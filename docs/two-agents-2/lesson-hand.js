// Coordinates are measured at the index fingertip, in the same viewport as the
// real controls. Each tap has a travel, a hover, a press, and a visible lift.
function makeLessonHand(host){
  const hand=document.createElement('canvas');hand.className='lesson-hand';hand.hidden=true;
  hand.width=192;hand.height=224;hand.setAttribute('aria-hidden','true');host.append(hand);
  const g=hand.getContext('2d');g.scale(2,2);
  g.beginPath();g.moveTo(24,60);g.lineTo(15,16);g.bezierCurveTo(12,3,26,0,30,12);
  g.lineTo(39,42);g.bezierCurveTo(37,29,49,26,54,38);g.lineTo(56,43);
  g.bezierCurveTo(55,30,68,32,71,44);g.bezierCurveTo(75,36,84,40,86,52);
  g.lineTo(89,70);g.bezierCurveTo(93,82,85,91,81,98);g.lineTo(57,106);
  g.bezierCurveTo(47,103,37,94,29,88);g.lineTo(5,68);g.bezierCurveTo(-3,60,5,51,14,54);
  g.closePath();g.fillStyle='#fff5dc';g.lineWidth=3.5;g.lineJoin='round';g.strokeStyle='#173a54';g.fill();g.stroke();
  g.beginPath();g.moveTo(52,100);g.lineTo(82,88);g.lineTo(89,101);g.lineTo(59,111);g.closePath();
  g.fillStyle='#4686ab';g.fill();g.stroke();
  let last=null;
  function hide(){hand.hidden=true;last=null;delete hand.dataset.gesture;host.querySelector('.demo-touch')?.classList.remove('demo-touch');}
  function tap(target,animate,press,lift){
    const box=host.getBoundingClientRect(),start=last||{x:box.width*.47,y:box.height*.72};
    hand.dataset.gesture='tap';
    const picture=target.querySelector('img,canvas,svg');
    const aim=picture||target;
    // Approach pictures near the footer from above to keep their labels clear.
    const angle=picture&&target.getBoundingClientRect().top>box.height*.73?150:0;
    let didPress=false;hand.hidden=false;
    if(picture)target.classList.add('demo-target');
    animate(2450,ms=>{
      const rect=aim.getBoundingClientRect(),x=rect.left-box.left+rect.width*.50,y=rect.top-box.top+rect.height*.48;
      const u=Math.min(1,ms/1080),ease=u*u*(3-2*u);
      const px=start.x+(x-start.x)*ease,py=start.y+(y-start.y)*ease;
      const down=Math.max(0,Math.min(1,(ms-1470)/190,(2160-ms)/240));
      hand.style.left=px+'px';hand.style.top=py+'px';
      hand.style.transform='translate(-22%,-7%) rotate('+angle+'deg) scale('+(1-.20*down)+')';
      if(ms>=1630&&!didPress){didPress=true;target.classList.add('demo-touch');press();}
      if(ms>=2120)target.classList.remove('demo-touch');
      last={x:px,y:py};
    },()=>{target.classList.remove('demo-touch','demo-target');lift();});
  }
  function point(target,animate,done=()=>{},duration=3000){
    const nodes=Array.isArray(target)?target:[target];
    const box=host.getBoundingClientRect(),start=last||{x:box.width*.46,y:box.height*.62};
    hand.dataset.gesture='point';hand.hidden=false;
    animate(duration,ms=>{
      const boxes=nodes.map(el=>el.getBoundingClientRect());
      const left=Math.min(...boxes.map(b=>b.left))-box.left,right=Math.max(...boxes.map(b=>b.right))-box.left;
      let mirror=right>box.width*.80,angle=-40,above=false;
      const first=nodes[0],row=first.parentElement;
      if(row.classList.contains('ride-marks')){
        const index=[...row.children].indexOf(first),col=index%4;
        if(nodes.length===1){
          const last=first===row.lastElementChild||col===3;
          mirror=col===0&&!last;
          // An interior dot has neighbours on both sides. Point just
          // above it so the hand leaves the other dots visible.
          above=col>0&&!last;
          if(above)angle=-110;
        }else if(nodes.length<4){mirror=col===0;}
      }else if(first.dataset.spot){mirror=(left+right)/2<box.width/2;}
      // Leave the fingertip just outside a dot, including the lone fifth
      // dot at the beginning of the second row.
      const gap=row.classList.contains('ride-marks')?10:4;
      // The invisible touch target extends beyond the painted footprints.
      // Aim inside it so the fingertip clears the guardrail.
      const inset=first.dataset.spot?(right-left)*.27:-gap;
      const x=above?(left+right)/2:mirror?left+inset:right-inset;
      const y=above?boxes[0].top-box.top-3:(boxes[0].top+boxes[0].bottom)/2-box.top;
      const u=Math.min(1,ms/780),mix=u*u*(3-2*u);
      const px=start.x+(x-start.x)*mix,py=start.y+(y-start.y)*mix;
      hand.style.left=px+'px';hand.style.top=py+'px';
      hand.style.transform='translate(-22%,-7%) scaleX('+(mirror?-1:1)+') rotate('+angle+'deg)';
      last={x:px,y:py};
    },done);
  }
  return {tap,point,hide};
}

// Both buttons use the same hand, cuff, and scale. Flip the drawing to
// reverse the gesture without changing the prominence of either choice.
function makeThumbPicture(up){
  const picture=document.createElement('canvas');picture.width=216;picture.height=216;
  picture.setAttribute('aria-hidden','true');
  const g=picture.getContext('2d');g.scale(2,2);
  if(!up){g.translate(0,108);g.scale(1,-1);}
  g.strokeStyle='#253d4c';g.lineWidth=3.2;g.lineJoin='round';g.lineCap='round';
  function paint(shape,fill){const path=new Path2D(shape);g.fillStyle=fill;g.fill(path);g.stroke(path);}
  paint('M25 54 C34 54 38 48 43 42 C50 34 53 27 54 16 C55 7 63 7 68 14 C73 21 69 32 65 41 L85 41 C95 41 98 50 92 56 C97 60 95 67 90 70 C93 75 90 81 85 83 C86 90 82 94 75 94 L55 94 C44 94 37 89 26 88 Z','#f4c792');
  g.lineWidth=2.1;g.strokeStyle='#925f43';
  g.stroke(new Path2D('M92 56 L76 56 M90 70 L75 70 M85 83 L72 83'));
  g.strokeStyle='#253d4c';g.lineWidth=3.2;
  paint('M12 51 L26 51 Q30 51 30 55 L30 90 Q30 94 26 94 L12 94 Q8 94 8 90 L8 55 Q8 51 12 51 Z','#528eaf');
  return picture;
}
