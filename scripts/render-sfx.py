"""Run from the repo root with the pinned earshot checkout on PYTHONPATH (see NOTICE)."""
from pathlib import Path

import numpy as np
import soundfile as sf
import soxr
from earshot import sounds

# File name, earshot design, maximum duration in seconds, peak before the mix bus.
CUES = [
    ('confirm', 'menu/select', .35, .29), ('swing', 'swing/blade', .25, .48),
    ('cast', 'magic/cast', .55, .44), ('hit', 'hit/punch', .19, .56),
    ('crit', 'hit/crit', .24, .45), ('block', 'shield/block', .29, .46),
    ('death', 'hurt/thud', .39, .50), ('warning', 'countdown/beep', .3, .46),
    ('slam', 'impact/slam', .37, .54),
]
output = Path('public/sfx')
output.mkdir(exist_ok=True)
for name, design, seconds, peak in CUES:
    stereo, _ = sounds.render(design, seed=243, dur=seconds)
    mono = soxr.resample(stereo.mean(axis=1), 48000, 32000)[:round(seconds * 32000)]
    mono[-320:] *= np.linspace(1, 0, 320)
    mono *= peak / np.max(np.abs(mono))
    sf.write(output / f'{name}.ogg', mono, 32000, subtype='VORBIS')
    print(name, len(mono) / 32000, flush=True)
