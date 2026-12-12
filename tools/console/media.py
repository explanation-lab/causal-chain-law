"""Stage only active adult media in the four Pages directories. Run from the repository root."""
import os, concurrent.futures, json, shutil, subprocess, sys
from pathlib import Path
PILOTS={'intervening-causes-1':'intervening_causes/experiment1/pilot2','intervening-causes-2':'intervening_causes/experiment2/pilot1','two-agents-1':'two_agents/experiment/pilot1','two-agents-2':'two_agents/experiment2/pilot1'}
base=Path('code/intervening_causes/experiment1/pilot1')
docs=Path('docs')
files={}
for slug, child in PILOTS.items():
    root=Path('code')/child
    destination=docs/slug
    steps=json.loads(subprocess.check_output(['node','-e',"""const s=require('./'+process.argv[1]+'/story.js');console.log(JSON.stringify(s.conditions.flatMap(condition=>s.itinerary(Object.keys(s.contexts).map(context=>({context,condition}))))))""",str(root)]))
    for step in steps:
        if not step.get('text'):continue
        where=root if step.get('context') else base
        if slug=='intervening-causes-1' and not(step.get('condition')=='accidental' and (step['id']=='story' or step.get('context')=='puddle' and (step['id'] in ('travel','return') or step['id'].startswith('meet-')))):where=base
        for sz in ('wide','tablet','portrait'):
            lay='landscape' if sz=='tablet' and slug.startswith('two-') and step.get('context') else sz
            for ext in (['.jpg','.mp4'] if step.get('movie') or step.get('ambient') else ['.jpg']):
                f=Path('media/visits')/lay/((step.get('file') or step['id'])+ext)
                assert (where/f).exists(),where/f
                assert files.setdefault(destination/f,where/f)==where/f, f
    for src,dst in [(root/'media/reminders',destination/'media/reminders'),(root.parent/'adult/pilot1/reminders',destination/'reminders'),(base/'media/playground',docs/'shared/playground')]:
        for f in src.rglob('*'):
            if f.is_file() and not f.name.startswith('.'):files[dst/f.relative_to(src)]=f
files[docs/'shared/nunito.woff2']=base/'vendor/nunito.woff2'
print('assets',len(files), {k:round(sum(f.stat().st_size for f in files.values() if f.suffix==k)/1e6,2) for k in set(f.suffix for f in files.values())},flush=True)
def stage(item):
    out,f=item
    if out.is_file() and out.stat().st_mtime >= f.stat().st_mtime:return
    out.parent.mkdir(parents=True,exist_ok=True)
    tmp=out.with_name('.tmp-'+out.name)
    if f.suffix=='.mp4':
        subprocess.run([os.getenv('FFMPEG','ffmpeg'),'-nostdin','-v','error','-y','-threads','2','-i',str(f),'-an','-vf',"scale=w='min(iw,1280)':h='min(ih,1280)':force_original_aspect_ratio=decrease:force_divisible_by=2",'-c:v','libx264','-crf','25','-preset','veryfast','-threads','3','-pix_fmt','yuv420p','-movflags','+faststart',str(tmp)],check=True)
        if tmp.stat().st_size>f.stat().st_size:shutil.copyfile(f,tmp)
    else:shutil.copyfile(f,tmp)
    tmp.replace(out)
if '--stage' in sys.argv:
    docs.mkdir(exist_ok=True)
    (docs/'.nojekyll').touch()
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        for i,_ in enumerate(pool.map(stage,files.items())):
            if i%250==0:print(i,flush=True)
    print('total MB',sum(f.stat().st_size for f in files)/1e6)
