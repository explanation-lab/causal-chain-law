"""Package one offline index.html. Optionally reuse already-compressed Pilot 1 artwork."""
import argparse, base64, json, mimetypes, re, zipfile
from pathlib import Path

here=Path(__file__).resolve().parents[1]
first=here.parent/'pilot1'
parser=argparse.ArgumentParser()
parser.add_argument('output',type=Path)
parser.add_argument('--reuse-html',type=Path,help='Extracted Pilot 1 collaborator index')
args=parser.parse_args()
def script(code):
    return '<script>'+code.replace('</script','<\\/script')+'</script>'
def packed(value):
    return json.dumps(value,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
def inline_css(css):
    font=base64.b64encode((first/'vendor/nunito.woff2').read_bytes()).decode()
    return css.replace('../pilot1/vendor/nunito.woff2','data:font/woff2;base64,'+font)
def sources(page):
    def js(m):
        name=m[1];s=(here/name).read_text()
        if name=='study.js':
            s=s.replace("const review=params.","const review=window.MapleEmbeddedReviewer===true||params.")
            s=s.replace("frame.src='index.html?review=1'","frame.srcdoc=MapleBundle.reviewerPage()")
            s=s.replace("    reviewHome=MapleReview.open(","    document.querySelector('.review-links a[href=\"script.html\"]').href=MapleBundle.recordingURL();\n    reviewHome=MapleReview.open(")
            s=s.replace("img.src=stem+'.jpg'","img.src=MapleBundle.url(stem+'.jpg')").replace("video.src=stem+'.mp4'","video.src=MapleBundle.url(stem+'.mp4')").replace("ambient.src=stem+'.mp4'","ambient.src=MapleBundle.url(stem+'.mp4')")
            s=s.replace("'+stem+'.jpg\")'","'+MapleBundle.url(stem+'.jpg')+'\")'").replace("fetch(stem+'.mp4',","fetch(MapleBundle.url(stem+'.mp4'),")
        if name=='recess.js':
            s=s.replace('src="../pilot1/media/playground/rides/town-sign.png"',"""src="'+MapleBundle.url('../pilot1/media/playground/rides/town-sign.png')+'\"""")
        if name=='playground.js':
            s=s.replace("script.src=root+id+'.js'","script.src=MapleBundle.url(root+id+'.js')").replace('img.src=root+file','img.src=MapleBundle.url(root+file)').replace("ground.src='../pilot1/media/playground/'+layout+'/lawn.jpg'","ground.src=MapleBundle.url('../pilot1/media/playground/'+layout+'/lawn.jpg')")
        if name=='reviewer.js':s=s.replace("location.protocol==='file:'","(location.protocol==='file:'||location.protocol==='about:')")
        return script(s)
    return re.sub(r'<script (?:defer )?src="([^"]+)"></script>',js,page)
template=(here/'index.html').read_text()
template=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+inline_css((here/m[1]).read_text())+'</style>',template)
tags=r'<script defer src="[^"]+"></script>'
scripts=sources(''.join(re.findall(tags,template)))
body=re.sub(tags,'',template)
review=body.replace('</body>',script('window.MapleEmbeddedReviewer=true;window.MapleBundle=parent.MapleBundle;')+scripts+'</body>')
record=sources(inline_css((here/'script.html').read_text())).replace('<a href="index.html?review=1">Study reviewer</a>','<button onclick="window.close()">Close script</button>')
assets={}
for folder in ['media/visits','media/playground']:
    for f in sorted((first/folder).rglob('*')):
        if f.is_file() and f.suffix in ('.mp4','.jpg','.webp','.png','.js') and '-story-accidental.' not in f.name:
            assets['../pilot1/'+str(f.relative_to(first))]=f
for folder in ['media/visits','media/reminders']:
    for f in sorted((here/folder).rglob('*')):
        if f.is_file() and f.suffix in ('.jpg','.mp4') and '.part.' not in f.name:assets[str(f.relative_to(here))]=f
old_index={};cache={}
if args.reuse_html:
    data=args.reuse_html.read_bytes()
    old_index=json.loads(re.search(rb'id="maple-index">(.*?)</script>',data)[1])
    cache={m[1].decode():(m.start(2),m.end(2)) for m in re.finditer(rb'<script type="application/octet-stream" id="([^"]+)" data-mime="[^"]+">([^<]+)</script>',data)}
keys={k:'m'+str(i) for i,k in enumerate(assets)}
loader="""window.MapleBundle=(()=>{
 const index=JSON.parse(document.getElementById('asset-index').textContent),loaded=new Map();
 function url(path){
  const key=index[path];if(!key)throw Error('Missing asset '+path);
  if(!loaded.has(key)){
   const el=document.getElementById(key);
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
        old=cache.get(old_index.get(path.removeprefix('../pilot1/'))) if path.startswith('../pilot1/') else None
        file.write(data[old[0]:old[1]] if old else base64.b64encode(f.read_bytes()))
        write('</script>')
    write(script(loader)+scripts+'</body>'+end)
