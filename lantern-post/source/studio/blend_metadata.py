"""Clean Blender's secondary paths without reserializing animation or media.

The sound strip directory isn't exposed through bpy. Shortening paths in bpy
also leaves the previous suffix after the first NUL. Use the file's own DNA
for field offsets and replace only these specific fixed-width char arrays.
This handles the seekable Zstandard files saved by Blender 5.2.
"""
from functools import lru_cache
from math import prod
import re
import struct

import zstandard

PATHS = {
    b'FileSelectParams': (b'DATA', b'dir'),
    b'Strip': (b'DATA', b'dir'),
    b'LibraryWeakReference': (b'DATA', b'library_filepath'),
    b'ImagePackedFile': (b'DATA', b'filepath'),
    # Image and bSound call the filepath "name" in the on-disk schema.
    b'Image': (b'IM\0\0', b'name'),
    b'bSound': (b'SO\0\0', b'name'),
}
BLOCK = struct.Struct('<4sIQQQ')


@lru_cache(maxsize=2)
def path_layout(dna):
    """Return the structure index, byte offset and capacity of each path."""
    pos = 4

    def section(tag):
        nonlocal pos
        pos = (pos + 3) & ~3
        if dna[pos:pos+4] != tag:
            raise ValueError('Unexpected Blender DNA section')
        pos += 4
        if tag == b'TLEN':
            return
        pos += 4
        return struct.unpack_from('<I', dna, pos-4)[0]

    def strings(tag):
        nonlocal pos
        count = section(tag)
        words = dna[pos:].split(b'\0', count)[:-1]
        pos += sum(map(len, words)) + count
        return words

    names = strings(b'NAME')
    types = strings(b'TYPE')
    section(b'TLEN')
    sizes = struct.unpack_from(f'<{len(types)}H', dna, pos)
    pos += len(types)*2
    found = {}
    for index in range(section(b'STRC')):
        kind, count = struct.unpack_from('<HH', dna, pos)
        pos += 4
        name = types[kind]
        if name in PATHS:
            offset = 0
            for member, label in struct.iter_unpack('<HH', dna[pos:pos+4*count]):
                field = names[label]
                size = 8 if b'*' in field else sizes[member]
                size *= prod(map(int, re.findall(rb'\[(\d+)\]', field)))
                if field.partition(b'[')[0] == PATHS[name][1] and types[member] == b'char':
                    found[index] = name, sizes[kind], offset, size
                offset += size
            if offset != sizes[kind] or index not in found:
                raise ValueError(f'Unexpected Blender layout for {name!r}')
        pos += 4*count
    if len(found) != len(PATHS):
        raise ValueError('Missing Blender path fields')
    return found


def path_slots(data):
    if not data.startswith(b'BLENDER17-01v'):
        raise ValueError('Expected a Blender 5 file')
    dna = data.rfind(b'SDNANAME')
    if dna < BLOCK.size or data[dna-BLOCK.size:dna-BLOCK.size+4] != b'DNA1':
        raise ValueError('Missing Blender schema')
    layout = path_layout(bytes(data[dna:]))
    pos = 17
    while pos < len(data):
        code, index, _, length, count = BLOCK.unpack_from(data, pos)
        pos += BLOCK.size
        if index in layout:
            name, stride, offset, width = layout[index]
            if code != PATHS[name][0] or length != stride*count or pos + length > len(data):
                raise ValueError(f'Unexpected block size for {name!r}')
            for i in range(count):
                start = pos + stride*i + offset
                yield name, start, start + width
        pos += length


def clean(source, output, replacement):
    """Check paths, optionally writing a separate staged copy."""
    packed = source.read_bytes()
    count, flags, magic = struct.unpack_from('<IBI', packed, -9)
    start = len(packed) - 17 - count*8
    if (flags or magic != 0x8f92eab1 or start <= 0
            or struct.unpack_from('<II', packed, start) != (0x184d2a5e, count*8+9)):
        raise ValueError(f'Expected a Blender seekable Zstandard file: {source.name}')
    frames = list(struct.iter_unpack('<II', packed[start+8:-9]))
    decoder = zstandard.ZstdDecompressor()
    data = bytearray()
    compressed = 0
    for length, size in frames:
        chunk = decoder.decompress(packed[compressed:compressed+length])
        if len(chunk) != size:
            raise ValueError('Truncated Blender frame')
        data.extend(chunk)
        compressed += length
    if compressed != start:
        raise ValueError('Invalid Blender seek table')

    changed = []
    for name, a, b in path_slots(data):
        old = data[a:b].partition(b'\0')[0].decode('utf8').replace('\\', '/')
        new = replacement(name, old).encode('utf8')
        if len(new) >= b-a:
            raise ValueError(f'Path too long in {source.name}')
        field = new.ljust(b-a, b'\0')
        if field != data[a:b]:
            if output is None:
                raise ValueError(f'Non-portable {name.decode()} in {source.name}. Run relink.')
            data[a:b] = field
            changed.append((a, b))
    if not changed:
        return False

    # Preserve untouched frames verbatim, including the thumbnail and DNA.
    encoder = zstandard.ZstdCompressor(level=3)
    pos = compressed = 0
    with output.open('xb') as dest:
        for i, (length, size) in enumerate(frames):
            if any(a < pos+size and b > pos for a, b in changed):
                chunk = encoder.compress(data[pos:pos+size])
                frames[i] = len(chunk), size
            else:
                chunk = packed[compressed:compressed+length]
            dest.write(chunk)
            pos += size
            compressed += length
        dest.write(packed[start:start+8])
        for frame in frames:
            dest.write(struct.pack('<II', *frame))
        dest.write(packed[-9:])
    return True
