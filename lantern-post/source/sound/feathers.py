"""Duo's two-syllable calls and the soft air pushed by a cupped wing."""
import numpy as np
from bank import breeze, curve, keep, line, phase, place, tau, white, window


def whistle(duration, pitches):
    t = line(duration)
    # Let the air start before the throat takes up the note. A little
    # flutter in the air column keeps the glissando from sounding digital.
    breath = white(t, 1350, 4020) * window(t, .011, .081)
    f = curve(t, pitches) * (1 + .004 * breeze(t, 37) + .009 * np.sin(tau * 8.3 * t))
    p = phase(f)
    throat = np.sin(p) + .107 * np.sin(2 * p + .71) + .034 * np.sin(3 * p + 1.4)
    return .027 * breath + throat * window(t, .029, duration * .57) * (1 + .024 * breeze(t, 59))


def record():
    # These two shapes line up with the short and long beak openings
    # in the flight cycle. Leave a little silence to separate the notes.
    for i, (short, long) in enumerate([
        ([474, 555, 587, 575, 522], [639, 751, 787, 773, 734, 647, 564]),
        ([619, 721, 744, 709, 639], [635, 564, 554, 568, 549, 505, 443])
    ]):
        voice = np.zeros_like(line(.428))
        place(voice, 0, whistle(.124, short), .71)
        place(voice, .166, whistle(.248, long))
        keep('duo' + str(i), voice)

    for i in range(2):
        t = line(.184 + .023 * i)
        # Air under the wing, then a short staggered brush of primaries.
        # Keep the tip noise soft enough to disappear at a distance.
        air = white(t, 105, 413) + .33 * white(t, 423, 1461)
        wing = air * window(t, .044, t[-1] - .05)
        for j in range(3):
            u = line(.075 + .011 * j)
            feather = white(u, 1213 + j * 384, 5367) * window(u, .017, .054)
            place(wing, .019 + j * (.019 + i * .006), feather, .112 - j * .019)
        keep('pinion' + str(i), wing)
