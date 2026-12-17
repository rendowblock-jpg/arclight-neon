"""Run with the Modal client. Only the Blender recipe and selected craft IDs go to the worker."""
import argparse
from pathlib import Path
import modal

ROOT = Path(__file__).resolve().parents[2]
IDS = ('07', '09', '03', '04', '12')
app = modal.App('arclight-fleet')
image = (modal.Image.debian_slim(python_version='3.11')
         .apt_install('libx11-6', 'libxi6', 'libxrender1', 'libxfixes3', 'libxkbcommon0', 'libsm6', 'libgl1', 'libegl1', 'libxxf86vm1')
         .pip_install('numpy==1.26.4', 'bpy==4.2.0'))

@app.function(image=image, cpu=4, memory=4096, timeout=420, max_containers=2, serialized=True)
def forge(source, craft, render):
    import subprocess, sys, tempfile
    from pathlib import Path
    with tempfile.TemporaryDirectory() as tmp:
        recipe = Path(tmp)/'fleet.py'
        recipe.write_text(source, encoding='utf8')
        job = subprocess.run([sys.executable, str(recipe), craft, render], cwd=tmp,
                             text=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=390)
        if job.returncode:
            raise RuntimeError(job.stdout[-1300:] or 'Blender exited with code %d' % job.returncode)
        return craft, {p.suffix:p.read_bytes() for p in Path(tmp).glob('flight.*')}, job.stdout[-220:]

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('craft', nargs='*', default=list(IDS))
    parser.add_argument('--render',choices=['none','rear','front','plan'],default='rear')
    args = parser.parse_args()
    assert all(i in (*IDS,'check') for i in args.craft)
    out = ROOT/'review'/'fleet-forge'
    out.mkdir(parents=True,exist_ok=True)
    jobs = [('import bpy; print(bpy.app.version_string)' if i=='check' else
             Path(__file__).with_name('fleet.py').read_text('utf8'), i, args.render) for i in args.craft]
    with app.run():
        for i, files, log in forge.starmap(jobs, order_outputs=False):
            print(i,log,flush=True)
            for ext, content in files.items():
                assert ext in ('.glb','.png','.blend')
                name = i + ('-'+args.render if ext=='.png' else '') + ext
                (out/name).write_bytes(content)
                print(name,len(content),flush=True)
