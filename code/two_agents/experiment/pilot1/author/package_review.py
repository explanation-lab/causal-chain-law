"""Write a double-clickable, offline reviewer archive containing just index.html."""
import argparse
import base64
import json
import mimetypes
import re
import zipfile
from pathlib import Path

here = Path(__file__).resolve().parents[1]
shared_path = '../../../intervening_causes/experiment1/pilot1/'
shared = (here / shared_path).resolve()
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('output', type=Path)
args = parser.parse_args()

def script(code):
    return '<script>' + code.replace('</script', '<\\/script') + '</script>'

def packed(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')

font = 'data:font/woff2;base64,' + base64.b64encode((shared/'vendor/nunito.woff2').read_bytes()).decode()
def css(code):
    return re.sub(r'url\("[^"]*nunito.woff2"\)', lambda _: 'url("'+font+'")', code)

def sources(page):
    def inline(match):
        name = match[1]
        code = (here/name).read_text()
        if name == 'study.js':
            code = code.replace('const review=params.', 'const review=window.MapleEmbeddedReviewer===true||params.')
            code = code.replace("frame.src='index.html?review=1'", "frame.srcdoc=MapleBundle.reviewerPage()")
            code = code.replace('    reviewHome=MapleReview.open(', '''    document.querySelector('.review-links a[href="script.html"]').href=MapleBundle.recordingURL();
    reviewHome=MapleReview.open(''')
        if name=='reviewer.js':
            code=code.replace("location.protocol==='file:'","(location.protocol==='file:'||location.protocol==='about:')")
        return script(code)
    return re.sub(r'<script (?:defer )?src="([^"]+)"></script>',inline,page)

page=(here/'index.html').read_text()
page=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+css((here/m[1]).read_text())+'</style>',page)
tags=r'<script defer src="[^"]+"></script>'
scripts=sources(''.join(re.findall(tags,page)))
body=re.sub(tags,'',page)
review=body.replace('</body>',script('window.MapleEmbeddedReviewer=true;window.MapleBundle=parent.MapleBundle;')+scripts+'</body>')
record=sources(css((here/'script.html').read_text())).replace('<a href="index.html?review=1">Study reviewer</a>','<button onclick="window.close()">Close script</button>')
assets={}
for folder in ['visits','reminders']:
    for f in sorted((here/'media'/folder).rglob('*')):
        if f.suffix in ['.mp4','.jpg'] and '.partial' not in f.name and '-vista.' not in f.name:
            assets[f.relative_to(here).as_posix()]=f
for layout in ['portrait','wide','tablet']:
    for name in ['square-arrive','square-explore','town']:
        for ext in ['.mp4','.jpg']:
            rel='media/visits/'+layout+'/'+name+ext
            assets[shared_path+rel]=shared/rel
    rel='media/playground/'+layout+'/lawn.jpg'
    assets[shared_path+rel]=shared/rel
actors={'Jo','Pip','Leo','Sam','Tess','Max','Maya','Ben','Nora','June','Ava','Zoe','Lina','Milo'}
for f in sorted((shared/'media/playground/rides').iterdir()):
    if f.suffix=='.js' or f.name in ['equipment.png','equipment-dim.png','equipment-cue.png','town-sign.png'] or (
        f.suffix=='.webp' and f.name.split('-')[0] in actors and f.name.split('-')[1] in ['deck','ground','back','wait','approach','ride','hello']):
        assets[shared_path+f.relative_to(shared).as_posix()]=f
keys={key:'a'+str(i) for i,key in enumerate(assets)}
loader="""window.MapleBundle=(()=>{
 const index=JSON.parse(document.getElementById('asset-index').textContent),loaded=new Map();
 function url(path){
  const key=index[path];if(!key)throw Error('Missing bundled asset '+path);
  if(!loaded.has(key)){const el=document.getElementById(key);
   const bytes=typeof Uint8Array.fromBase64==='function'?Uint8Array.fromBase64(el.textContent):Uint8Array.from(atob(el.textContent),s=>s.charCodeAt(0));
   loaded.set(key,URL.createObjectURL(new Blob([bytes],{type:el.dataset.mime})));el.remove();
  }return loaded.get(key);
 }
 let recording;
 return {url,reviewerPage:()=>JSON.parse(document.getElementById('review-page').textContent),
 recordingURL:()=>recording||=(URL.createObjectURL(new Blob([JSON.parse(document.getElementById('record-page').textContent)],{type:'text/html;charset=UTF-8'})))};
})();"""
start,end=body.split('</body>')
with zipfile.ZipFile(args.output,'w',zipfile.ZIP_DEFLATED,compresslevel=4) as z,z.open('index.html','w',force_zip64=True) as file:
    def write(s):file.write(s.encode())
    write(start)
    for key,obj in [('asset-index',keys),('review-page',review),('record-page',record)]:
        write('<script type="application/json" id="'+key+'">'+packed(obj)+'</script>')
    for path,f in assets.items():
        mime='application/javascript' if f.suffix=='.js' else mimetypes.guess_type(f)[0]
        write(f'<script type="application/octet-stream" id="{keys[path]}" data-mime="{mime}">')
        file.write(base64.b64encode(f.read_bytes()))
        write('</script>')
    write(script(loader)+scripts+'</body>'+end)
