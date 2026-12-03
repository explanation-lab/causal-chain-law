"""Use the original Maplewood square and its outbound paths, cutting before any previous cast."""
import os, subprocess
from pathlib import Path
here = Path(__file__).resolve().parents[1]
shared = here.parents[2]/'intervening_causes/experiment1/pilot1/media/visits'
encoder = os.environ.get('FFMPEG_PATH','ffmpeg')
# The school door opens at 2.8 seconds. Other routes turn off the square
# earlier to reach a new gate, picnic bay or side of the garden.
routes = {'marbles':('to-puddle',2.48),'bridge':('to-hill',1.45),
          'wagon':('to-hill',3.53),'blocks':('to-blocks',2.45),
          'lunch':('to-picnic',1.14),'cart':('to-steps',1.04)}
def encode(*args):
    subprocess.run([encoder,'-hide_banner','-loglevel','error','-y',*map(str,args)],check=True)
for layout,old,size in [('landscape','tablet','960:720'),('portrait','portrait','720:960'),('wide','wide','1280:720')]:
    if os.environ.get('LAYOUTS') and layout not in os.environ['LAYOUTS'].split(','): continue
    directory=here/'media/visits'/layout
    for id,(journey,cut) in routes.items():
        if os.environ.get('CONTEXTS') and id not in os.environ['CONTEXTS'].split(','): continue
        # The first frame of C establishes an independently approaching child.
        # Keep travel condition-neutral by showing the location without either child.
        vista=directory/(id+'-vista.jpg')
        if not vista.exists(): continue
        for inbound in [True,False]:
            name=id+('-in' if inbound else '-out')
            route=shared/old/(journey+'.mp4')
            path=f"[0:v]trim=duration={cut},setpts=PTS-STARTPTS,scale={size},fps=24,setsar=1"
            if not inbound:path+=',reverse'
            path+='[path];[1:v]fps=24,setsar=1[place];'
            a,b,offset=('path','place',cut-.32) if inbound else ('place','path',.55)
            graph=path+f'[{a}][{b}]xfade=transition=fade:duration=0.32:offset={offset:.3f},format=yuv420p'
            dst=directory/(name+'.mp4')
            encode('-i',route,'-loop','1','-t','0.88','-i',vista,'-filter_complex',graph,
                   '-an','-c:v','libx264','-preset','fast','-crf','21','-movflags','+faststart',dst)
            encode('-i',dst,'-frames:v',1,'-q:v',3,directory/(name+'.jpg'))
