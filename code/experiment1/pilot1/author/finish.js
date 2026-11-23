// Surface painting and daylight adapted from the Willow Valley adult pilot.
const OrchardFinish=(()=>{
  const T=THREE,tiles=new Map(),surfaces=new Map(),probes=new WeakMap();
  function texture(kind) {
    if(tiles.has(kind))return tiles.get(kind);
    const n=256, canvas=document.createElement("canvas");canvas.width=canvas.height=n;
    const ctx=canvas.getContext("2d",{willReadFrequently:true});
    let seed=813;
    function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
    const grey=v=>"rgb("+[v,v,v].join(",")+")";
    const pixels=ctx.createImageData(n,n);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const phase=2*Math.PI/n, k=(x+y*n)*4;
      const broad=Math.sin(phase*(3*x+2*y)+.8*Math.sin(phase*y*4))*Math.cos(phase*(2*y-x));
      const v=222+8*broad+(rand()-.5)*20;
      for(let j=0;j<3;j++)pixels.data[k+j]=v;
      pixels.data[k+3]=255;
    }
    ctx.putImageData(pixels,0,0);
    // Repeat strokes across the tile boundaries so the seams disappear under mipmapping.
    function marks(count,paint){
      for(let i=0;i<count;i++){
        const x=rand()*n,y=rand()*n,k=rand(),l=rand();
        for(const dx of [-n,0,n])for(const dy of [-n,0,n])paint(x+dx,y+dy,k,l);
      }
    }
    function line(x,y,dx,dy,bend,width,color){
      ctx.strokeStyle=grey(color);ctx.lineWidth=width;ctx.lineCap="round";
      ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+dx*.4+bend,y+dy*.6,x+dx,y+dy);ctx.stroke();
    }
    if(kind==="grass"||kind==="leaves"){
      const grass=kind==="grass";
      marks(grass?1900:630,(x,y,k,l)=>{
        const h=grass?3+6*k:5+10*k;
        line(x,y,(l-.45)*h,-h,k*2,grass?.7+k:2+k*3,158+Math.floor(84*l));
        line(x+1,y-1,(l-.25)*h,-h*.8,1,.75,233+Math.floor(k*18));
      });
    }else if(kind==="cloth"){
      for(let k=0;k<n;k+=4){
        line(k,0,0,n,0,.8,193);line(0,k,n,0,0,.8,202);
      }
    }else if(kind==="wood"){
      for(let i=-4;i<72;i++){
        const x=i*4,offset=rand()*6.28;
        ctx.lineWidth=.55+rand()*1.7;ctx.strokeStyle=grey(147+Math.floor(rand()*70));ctx.beginPath();
        for(let y=0;y<=n;y+=2){const xx=x+2*Math.sin(y*Math.PI/128+offset)+.85*Math.sin(y*Math.PI/32+offset);if(y)ctx.lineTo(xx,y);else ctx.moveTo(xx,y);}ctx.stroke();
      }
      marks(12,(x,y,k,l)=>{for(let j=1;j<4;j++){ctx.beginPath();ctx.ellipse(x,y,(1+k)*j,(2+2*l)*j,.04,0,Math.PI*2);ctx.lineWidth=1;ctx.strokeStyle=grey(145+j*15);ctx.stroke();}});
    }else if(kind==="stone"){
      marks(1300,(x,y,k,l)=>line(x,y,1+4*k,-l,l,1+k,161+Math.floor(93*l)));
      for(let i=0;i<9;i++){
        const offset=rand()*6.28,base=i*32;
        for(const dy of [-256,0,256]){
          ctx.lineWidth=.8;ctx.strokeStyle=grey(157+i%3*13);ctx.beginPath();
          for(let x=0;x<=n;x+=2){const y=dy+base+6*Math.sin(x*Math.PI/128+offset)+2*Math.sin(x*Math.PI/32);if(x)ctx.lineTo(x,y);else ctx.moveTo(x,y);}ctx.stroke();
        }
      }
    }else if(kind==="path"){
      marks(2000,(x,y,k,l)=>line(x,y,1+3*k,-l,l,1+2*k,153+Math.floor(l*99)));
    }
    const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
    const relief=ctx.getImageData(0,0,n,n).data, normal=new Uint8Array(n*n*4);
    function height(x,y){return relief[4*(((y+n)%n)*n+((x+n)%n))]/255;}
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const i=4*(y*n+x), dx=(height(x-1,y)-height(x+1,y))*1.9,dy=(height(x,y+1)-height(x,y-1))*1.9;
      const length=Math.hypot(dx,dy,1);
      normal[i]=127.5*(1+dx/length);normal[i+1]=127.5*(1+dy/length);normal[i+2]=127.5*(1+1/length);normal[i+3]=255;
    }
    const norm=new T.DataTexture(normal,n,n);norm.flipY=true;norm.generateMipmaps=true;norm.minFilter=T.LinearMipmapLinearFilter;norm.magFilter=T.LinearFilter;norm.needsUpdate=true;
    const pair=[tex,norm];tiles.set(kind,pair);return pair;
  }
  function surface(kind,repeatX=1,repeatY=repeatX){
    const key=[kind,repeatX,repeatY].join("/");
    if(surfaces.has(key))return surfaces.get(key);
    const [map,normalMap]=texture(kind).map(source=>{
      const tex=source.clone();tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(repeatX,repeatY);tex.anisotropy=8;tex.needsUpdate=true;return tex;
    });
    const water=kind==="water",stone=kind==="stone",leaf=kind==="leaves";
    const mat=new T.MeshStandardMaterial({map,normalMap,normalScale:new T.Vector2(1,1).multiplyScalar(water?.3:stone?.8:.46),
      roughness:water?.18:leaf?.55:stone?.79:.85,metalness:water?.13:0});
    surfaces.set(key,mat);return mat;
  }
  function daylight(renderer,scene){
    if(!probes.has(renderer)){
      const w=256,h=128,data=new Float32Array(w*h*4);
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const lon=(x/w-.5)*Math.PI*2,lat=(y/h-.5)*Math.PI,idx=(x+w*y)*4;
        const ambient=.09+.12*Math.max(0,Math.sin(lat));
        const sun=3.5*Math.exp(-((lon+1.7)**2/.22+(lat-.62)**2/.12));
        const rim=2.8*Math.exp(-((lon-1.1)**2/.14+(lat-.34)**2/.20));
        data.set([ambient+sun+rim*.83,ambient*1.13+sun*.97+rim*.94,ambient*1.36+sun*.89+rim,1],idx);
      }
      const hdr=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType);hdr.mapping=T.EquirectangularReflectionMapping;hdr.needsUpdate=true;
      const gen=new T.PMREMGenerator(renderer);probes.set(renderer,gen.fromEquirectangular(hdr));gen.dispose();hdr.dispose();
    }
    scene.environment=probes.get(renderer).texture;
    const dome=new T.SphereGeometry(1,48,32),pos=dome.attributes.position,colors=[];
    const horizon=new T.Color(0xbce7ef),zenith=new T.Color(0x2178ca);
    for(let i=0;i<pos.count;i++){
      const c=horizon.clone().lerp(zenith,Math.min(1,Math.max(0,(pos.getY(i)+.015)*2.55))**.65);colors.push(c.r,c.g,c.b);
    }
    dome.setAttribute("color",new T.Float32BufferAttribute(colors,3));
    const sky=new T.Mesh(dome,new T.MeshBasicMaterial({side:T.BackSide,vertexColors:true,fog:false,depthWrite:false}));
    sky.scale.setScalar(160);sky.renderOrder=-3;scene.add(sky);return sky;
  }
  return {surface,daylight};
})();
