// Range requests let a tablet resume a film at the same instant after rotation.
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const root=fs.realpathSync(path.resolve(__dirname,'..'));
const port=Number(process.argv[2]||8000),host=process.argv[3]||'127.0.0.1';
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.jpg':'image/jpeg',
  '.webp':'image/webp','.mp4':'video/mp4','.woff2':'font/woff2','.glb':'model/gltf-binary','.md':'text/plain; charset=utf-8'};
function byteRange(header,size){
  const range=/^bytes=(\d*)-(\d*)$/.exec(header);
  if(!range||(!range[1]&&!range[2]))return null;
  const start=range[1]?Number(range[1]):Math.max(0,size-Number(range[2]));
  const end=range[1]&&range[2]?Math.min(size-1,Number(range[2])):size-1;
  return Number.isSafeInteger(start)&&Number.isSafeInteger(end)&&start<=end&&start<size?{start,end}:null;
}
http.createServer(async(req,res)=>{
  try{
    if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{Allow:'GET, HEAD'}).end();return;}
    const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    const file=await fs.promises.realpath(path.join(root,name==='/'?'index.html':name));
    if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
    const stat=await fs.promises.stat(file);
    if(!stat.isFile()){res.writeHead(404).end();return;}
    const headers={'Accept-Ranges':'bytes','Content-Type':types[path.extname(file)]||'application/octet-stream','Content-Length':stat.size};
    let range;
    if(req.headers.range){
      range=byteRange(req.headers.range,stat.size);
      if(!range){res.writeHead(416,{'Content-Range':'bytes */'+stat.size}).end();return;}
      headers['Content-Range']='bytes '+range.start+'-'+range.end+'/'+stat.size;
      headers['Content-Length']=range.end-range.start+1;
    }
    res.writeHead(range?206:200,headers);
    if(req.method==='HEAD'){res.end();return;}
    const stream=fs.createReadStream(file,range||{});
    res.on('close',()=>stream.destroy());stream.on('error',()=>res.destroy());stream.pipe(res);
  }catch{if(!res.headersSent)res.writeHead(404);res.end();}
}).listen(port,host,()=>console.log('Maplewood is available at http://'+host+':'+port+'/'));
