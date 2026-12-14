"""Export or check the individual, uncompressed mono effects in the village bank."""
import argparse
import json
from pathlib import Path
import wave

BANK = Path(__file__).resolve().parents[2] / 'studies' / 'audio'


def separate(verify=False):
    folder = BANK / 'effects'
    if not verify:
        folder.mkdir(exist_ok=True)
    index = json.loads((BANK / 'locations.json').read_text(encoding='utf-8'))
    frames = 0
    with wave.open(str(BANK / 'locations.wav'), 'rb') as bank:
        rate = bank.getframerate()
        if (rate, bank.getnchannels(), bank.getsampwidth()) != (48000, 1, 2):
            raise ValueError('Expected the original 48 kHz mono bank')
        for name, (begin, duration, _) in index.items():
            if not name.isascii() or not name.isalnum():
                raise ValueError(name)
            dest = folder / (name + '.wav')
            # Trim both the silence between takes and the MP3 loop guards.
            count = round(rate * duration)
            bank.setpos(round(rate * begin))
            samples = bank.readframes(count)
            if count <= 0 or len(samples) != count * 2:
                raise ValueError('Truncated clip ' + name)
            if not verify:
                with wave.open(str(dest), 'wb') as out:
                    out.setparams((1, 2, rate, count, 'NONE', 'not compressed'))
                    out.writeframes(samples)
            with wave.open(str(dest), 'rb') as clip:
                if clip.getparams()[:4] != (1, 2, rate, count) or clip.readframes(count) != samples:
                    raise ValueError('Unexpected contents in ' + str(dest))
            frames += count
    print(f'Checked {len(index)} individual effects against the lossless bank, {frames:,} samples.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--verify', action='store_true', help='Check existing files without writing.')
    separate(parser.parse_args().verify)
