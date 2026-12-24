"""FrankenPHP's padded walk, brass links, saddle and replies to the organ."""
import numpy as np
from bank import breeze, curve, keep, line, phase, place, rnd, tau, white, window
from quay import knock


def pad(surface, index):
    # The sole settles heel first. Let the pressure roll forward onto
    # the toe pads, then lose the high frequencies as the weight settles.
    t = line(.361 if surface == 'Board' else .291)
    x = .57 * white(t, 122, 347) * window(t, .013, .11) * np.exp(-t * 29)
    x += .14 * white(t, 494, 2037) * window(t, .004, .14) * np.exp(-t * 58)
    u = line(.126)
    place(x, rnd(.017, .027), knock(u, rnd(134, 165), .53), .26)
    if surface == 'Board':
        # Resonance of the same boards as PHP, with less of a heel knock.
        place(x, .008, knock(t, rnd(103, 141), 1.34), .48)
        place(x, .034, white(u, 93, 176) * window(u, .018, .103), .13)
    else:
        # A small outward scrape on the square stones.
        grit = white(u, 753, 3821) * (.75 + .19 * breeze(u, 94))
        place(x, .011, grit * window(u, .022, .093), .108)
    keep('march' + surface + str(index), x)


def tack(index):
    # A few dull link impacts arriving after the foot plants. The ring
    # of a link is inharmonic, and dies quickly against the chest.
    chain = np.zeros_like(line(.269))
    u = line(.143)
    for start, volume in [(.038, .57), (.066, 1), (.099, .74), (.126, .36)]:
        pitch = rnd(1421, 1973)
        link = .35 * white(u, 1603, 5227) * np.exp(-176 * u)
        for ratio, gain in [(1, .56), (1.51, .41), (2.69, .23), (3.72, .126)]:
            link += gain * np.sin(tau * pitch * ratio * u) * np.exp(-u * (31 + ratio * 17))
        place(chain, start + rnd(-.006, .006), link * window(u, .001, .046), volume)
    keep('marchChain' + str(index), chain)

    # Unloading and reloading the leather cinch bend its pitch in
    # opposite directions. The second take includes Composer landing.
    t = line(.361 if index == 0 else .432)
    f = curve(t, [189, 233, 258, 327, 352] if index == 0 else [357, 281, 193, 213, 179])
    p = phase(f * (1 + .05 * breeze(t, 31)))
    friction = .34 * white(t, 199, 926) + .106 * white(t, 1538, 3221)
    bend = friction + .28 * np.sin(p) + .22 * np.sin(2.04 * p) + .13 * np.sin(2.86 * p)
    x = bend * window(t, .068, t[-1] * .77) * (.76 + .24 * breeze(t, 49))
    if index == 1:
        x += 1.41 * knock(t, 129, 1.21)
    keep('marchSaddle' + str(index), x)


def call(name, duration, pitches):
    t = line(duration)
    # An airy attack and a little curl on the release. Keep the middle
    # in tune with the organ. As the trunk opens, brighter harmonics appear.
    pressure = window(t, .082, .208)
    wobble = .007 * np.sin(tau * 6.17 * t) + .003 * breeze(t, 28)
    p = phase(curve(t, pitches) * (1 + wobble))
    lip = np.sin(p + .164 * np.sin(.5 * p)) + .33 * np.sin(2 * p + .21)
    brass = .22 * np.sin(3 * p + .89) + .117 * np.sin(4 * p) + .063 * np.sin(6 * p)
    air = .126 * white(t, 471, 1826) + .044 * white(t, 1844, 4175)
    x = pressure * (lip + pressure * brass) * (1 + .036 * breeze(t, 37))
    keep(name, x + air * window(t, .022, .137) * (.79 - .35 * pressure))


def record():
    for surface in ('Board', 'Stone'):
        for i in range(4):
            pad(surface, i)
    for i in range(2):
        tack(i)
        t = line(.446 + .103 * i)
        air = white(t, 138, 472) + .41 * white(t, 559, 1466) + .19 * white(t, 1732, 3411)
        chest = np.sin(phase(curve(t, [103, 147, 141, 111, 89])))
        breath = (.46 * air + .25 * chest) * (1 + .083 * breeze(t, 17))
        keep('marchBreath' + str(i), breath * window(t, .117, t[-1] * .71))
    call('marchCall', .594, [195, 252, 295, 328, 371, 379, 366, 304, 251])
    # G4 above the G3 bourdon in bar nine of Tailwind.
    call('marchEcho', .471, [342, 387, 392, 392, 392, 391, 381, 314])
