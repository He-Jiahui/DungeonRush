"""Fetch the exact reusable source assets for Blender 3.6 and the atlas baker."""
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from pathlib import Path
import json
import shutil
import subprocess
import zipfile

root = Path('.cache/actor-sources')
root.mkdir(parents=True, exist_ok=True)

def fetch(entry):
    file = root / entry['file']
    if file.is_file() and sha256(file.read_bytes()).hexdigest() == entry['sha256']:
        return
    file.parent.mkdir(parents=True,exist_ok=True)
    tmp = file.with_suffix(file.suffix + '.part')
    subprocess.run(['curl', '-fsSL', '--retry', '2', entry['url'], '-o', str(tmp)], check=True)
    if sha256(tmp.read_bytes()).hexdigest() != entry['sha256']:
        raise ValueError('Unexpected source data for ' + file.name)
    tmp.replace(file)

with ThreadPoolExecutor(max_workers=6) as pool:
    list(pool.map(fetch,json.loads(Path(__file__).with_name('sources.json').read_text())))
with zipfile.ZipFile(root/'bat.zip') as archive:
    for name in ['bat_v5.blend','bat_tex.jpg','bat_parts.jpg']:
        archive.extract(name,root/'bat')
seven = shutil.which('7z') or 'C:/Program Files/7-Zip/7z.exe'
subprocess.run([seven,'x','-y',str(root/'leech.7z'),'Tentacle.blend','-o'+str(root/'leech')],check=True)
