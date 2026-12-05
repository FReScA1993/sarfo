(() => {
  window.sarfoIntro = (onDone) => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    if (!Element.prototype.animate || motion.matches ||
        document.visibilityState === 'hidden' || document.querySelector('[data-sarfo-intro]')) return false;
    const vw=innerWidth, vh=innerHeight, cx=vw/2, cy=vh/2;
    const width=Math.min(vw*.29,vh*.23,118), height=width*248/336;
    if(width<=0)return false;
    const layer = document.createElement('div');
    layer.dataset.sarfoIntro = '';
    layer.setAttribute('aria-hidden','true');
    layer.style.cssText='position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:2147483647;will-change:opacity';
    const backdrop = document.createElement('div');
    backdrop.style.cssText='position:absolute;inset:0;background:linear-gradient(135deg,#2fe0a5,#0ea5e9);will-change:transform,opacity;transform-origin:center';
    // A fourth-order superellipse (x^4 + y^4 = 1), not a radius on a
    // rectangle. Overscan keeps its soft corners outside the initial viewport.
    const overscan=1.22;
    const squircle=Array.from({length:128},(_,i)=>{
      const a=i*Math.PI/64, x=Math.cos(a), y=Math.sin(a);
      const edge=v=>(50+50*Math.sign(v)*Math.sqrt(Math.abs(v))).toFixed(3)+'%';
      return edge(x)+' '+edge(y);
    }).join(',');
    const clip=`polygon(${squircle})`;
    backdrop.style.clipPath=clip;
    backdrop.style.webkitClipPath=clip;
    backdrop.style.transform=`scale(${overscan})`;
    const portal=document.createElement('canvas');
    const ctx=portal.getContext?.('2d');
    const usePortal=!!ctx&&typeof Path2D==='function'&&typeof requestAnimationFrame==='function';
    const density=Math.min(Math.max(window.devicePixelRatio||1,1),1.25);
    if(usePortal){
      portal.width=Math.ceil(vw*density);portal.height=Math.ceil(vh*density);
      portal.style.cssText=`position:absolute;left:0;top:0;width:${vw}px;height:${vh}px;display:none`;
    }
    const rotor = document.createElement('div');
    rotor.style.cssText='position:absolute;transform-origin:center;will-change:transform';
    Object.assign(rotor.style,{width:width+'px',height:height+'px',left:cx-width/2+'px',top:cy-height/2-20+'px'});
    const mainPath='M146 200L366 148A40 40 0 0 1 406 188V324A40 40 0 0 1 366 364H146A40 40 0 0 1 106 324V240A40 40 0 0 1 146 200Z',strapPath='M128 260L386 201';
    rotor.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="88 132 336 248" width="100%" height="100%" style="display:block;width:100%;height:100%;overflow:visible;stroke:none"><g fill="none" stroke="#04231c" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" style="stroke-dasharray:1 2;stroke-dashoffset:.95" d="${mainPath}" stroke-width="36"/><path pathLength="1" style="stroke-dasharray:1 2;stroke-dashoffset:1;opacity:0" d="${strapPath}" stroke-width="28"/></g><circle cx="332" cy="300" r="20" fill="#04231c" opacity="0"/></svg>`;
    layer.append(backdrop);
    if(usePortal)layer.append(portal);
    layer.append(rotor);
    const word = document.createElement('div');
    // Use the actual painted bottom of the wallet (364 + 18 SVG units).
    const wordWidth=width*.96,wordTop=cy-20+(382-256)*width/336+Math.max(25,width*.24);
    word.style.cssText='position:absolute;transform:translateX(-50%);will-change:opacity';
    Object.assign(word.style,{left:cx+'px',top:wordTop+'px',width:wordWidth+'px',height:wordWidth*32/156+'px'});
    const letterPaths=['M23 6Q20 3 12 3Q4 3 4 10Q4 14 13 16Q23 18 23 23Q23 29 13 29Q6 29 2 25', 'M33 29L44 3L55 29M37 21H51', 'M65 29V3H75Q85 3 85 10Q85 17 75 17H65M75 17L86 29', 'M97 29V3H118M97 15H114', 'M153 16C153 8 148 3 141 3C134 3 129 8 129 16C129 24 134 29 141 29C148 29 153 24 153 16Z'];
    word.innerHTML=`<svg viewBox="0 0 156 32" width="100%" height="100%" style="display:block;width:100%;height:100%;overflow:visible;stroke:none" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="#04231c" stroke-width="4.1" stroke-linecap="round" stroke-linejoin="round">${letterPaths.map(d=>`<path pathLength="1" d="${d}"/>`).join('')}</g></svg>`;
    layer.append(word);
    const letters=[...word.querySelectorAll('path')];
    letters.forEach(p=>{p.style.strokeDasharray='1 2';p.style.strokeDashoffset='1';});
    const [body, strap, dot] = rotor.querySelectorAll('path,circle');
    for(const p of [body,strap]) p.style.strokeDasharray='1 2';
    const jobs=[], controller=new AbortController();
    let done=false, mounted=false, timeout,raf;
    function finish(){
      if(done) return;
      done=true; clearTimeout(timeout); if(raf!=null)cancelAnimationFrame(raf); controller.abort();
      if(mounted){delete document.documentElement.dataset.sarfoIntroRunning; layer.remove();}
      jobs.forEach(j=>j.cancel()); onDone?.();
    }
    function run(el,frames,duration,delay=0,easing='cubic-bezier(.28,.12,.18,1)',fill='both'){
      const a=el.animate(frames,{duration,delay,easing,fill});
      jobs.push(a); return a;
    }
    try {
      run(body,[{strokeDashoffset:.95},{strokeDashoffset:0}],1110);
      run(strap,[{strokeDashoffset:1,opacity:0},{strokeDashoffset:.96,opacity:1,offset:.08},{strokeDashoffset:0,opacity:1}],390,780);
      run(dot,[{opacity:0},{opacity:1}],145,1210);
      const pose=(x,y,ry,rx,rz,w,h)=>`translate(${x}px,${y}px) perspective(400px) rotateY(${ry}deg) rotateX(${rx}deg) rotateZ(${rz}deg) scale(${w},${h})`;
      // Original poses and timing landmarks. Share tangents across segments so
      // a change in easing cannot introduce a speed snap between two poses.
      const stops=usePortal?[0,.31*2250/1600,.86,1]:[0,.31,.64,.81,1],poses=[
        [width*.22,height*.19,-34,15,-15,4.1,4.1],
        [width*.04,height*.07,-19,6,-7,2.34,2.34],
        [0,0,-2,1,-1,1.13,1.13],
        ...(usePortal?[[0,0,0,0,0,1,1]]:[[0,8,0,0,0,.97,.97],[0,20,0,0,0,.76,.76]])
      ];
      const h=stops.slice(1).map((t,i)=>t-stops[i]);
      const tangents=poses[0].map((_,k)=>{
        const slopes=h.map((span,i)=>(poses[i+1][k]-poses[i][k])/span);
        return [slopes[0],...slopes.slice(1).map((b,i)=>{const a=slopes[i];if(a*b<=0)return 0;
          const w1=2*h[i+1]+h[i],w2=h[i+1]+2*h[i];return (w1+w2)/(w1/a+w2/b);
        }),0];
      });
      const offsets=[...new Set([...stops,...Array.from({length:61},(_,i)=>i/60)])].sort((a,b)=>a-b);
      const samplePose=offset=>{
        const exact=stops.indexOf(offset);
        if(exact>=0)return poses[exact];
        const i=stops.findIndex(t=>t>offset)-1,q=(offset-stops[i])/h[i],q2=q*q,q3=q2*q;
        return poses[i].map((v,k)=>(2*q3-3*q2+1)*v+(q3-2*q2+q)*h[i]*tangents[k][i]+(-2*q3+3*q2)*poses[i+1][k]+(q3-q2)*h[i]*tangents[k][i+1]);
      };
      const fixed=n=>Number(n.toFixed(5));
      const frames=offsets.map(offset=>({offset,transform:pose(...samplePose(offset).map(fixed))}));

      let finalAnimation, animatePortal;
      const letterStart=1240, letterDuration=300, letterStagger=80;
      letters.forEach((p,k)=>run(p,[{strokeDashoffset:1,opacity:0},{strokeDashoffset:1,opacity:1,offset:.06},{strokeDashoffset:0,opacity:1}],letterDuration,letterStart+k*letterStagger));
      if(usePortal){
        // Draw the hole with Canvas 2D, not an SVG mask. The original CSS
        // gradient stays visible until the replacement frame is painted.
        const entry=1600, settled=letterStart+(letters.length-1)*letterStagger+letterDuration;
        const exitAt=settled+1000,duration=440;
        const dx=76*width/336,dy=44*width/336, dotR=20*width/336;
        const pinX=cx+dx,pinY=cy-20+dy;
        const fullRadius=Math.hypot(Math.max(pinX,vw-pinX),Math.max(pinY,vh-pinY))+4;
        const smooth=t=>t*t*(3-2*t);
        const limit=t=>Math.max(0,Math.min(1,t));
        const sample=t=>{
          const move=smooth(t);
          const radius=dotR+(fullRadius-dotR)*move**1.45;
          return{radius,open:smooth(limit((t-.04)/.20))};
        };
        ctx.setTransform(density,0,0,density,0,0);
        const diagonal=(vw+vh)*overscan/4;
        const gradient=ctx.createLinearGradient(cx-diagonal,cy-diagonal,cx+diagonal,cy+diagonal);
        gradient.addColorStop(0,'#2fe0a5');gradient.addColorStop(1,'#0ea5e9');
        run(rotor,frames,entry,0,'linear');

        const shape=new Path2D(mainPath),band=new Path2D(strapPath),namePaths=letterPaths.map(d=>new Path2D(d));
        // Render both wallet and aperture from one clock into one canvas.
        // The clock runs slightly past the reveal so it cannot end it early.
        finalAnimation=run(portal,[{opacity:1},{opacity:1}],exitAt+duration+64,0,'linear');
        let painted=false;
        animatePortal=()=>{
          if(done)return;
          const elapsed=finalAnimation.currentTime??0;
          if(elapsed>=settled){
            try{
              const t=limit((elapsed-exitAt)/duration),f=sample(t);
              ctx.clearRect(0,0,portal.width/density,portal.height/density);
              // The gradient never moves or folds. Only the transparent
              // aperture changes; the corners remain covered until it reaches them.
              ctx.fillStyle=gradient;
              ctx.fillRect(0,0,portal.width/density,portal.height/density);
              ctx.save();
              ctx.translate(pinX,pinY);
              const z=f.radius/dotR*width/336;
              ctx.scale(z,z);ctx.translate(-332,-300);
              ctx.strokeStyle='#04231c';ctx.lineCap='round';ctx.lineJoin='round';
              ctx.lineWidth=36;ctx.stroke(shape);
              ctx.lineWidth=28;ctx.stroke(band);
              ctx.restore();
              {
                // Draw both parts on the same surface throughout the hold
                // and zoom, so iOS cannot offset them on separate layers.
                ctx.save();ctx.translate(pinX,pinY);
                const camera=f.radius/dotR;
                ctx.scale(camera,camera);
                ctx.translate(cx-wordWidth/2-pinX,wordTop-pinY);
                ctx.scale(wordWidth/156,wordWidth/156);
                ctx.strokeStyle='#04231c';ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=4.1;
                namePaths.forEach(path=>ctx.stroke(path));ctx.restore();
              }
              // The solid dot scales with the wallet before the same pixels
              // become the aperture, always anchored at its original center.
              ctx.beginPath();ctx.arc(pinX,pinY,f.radius,0,2*Math.PI);
              if(f.open<1){ctx.fillStyle='#04231c';ctx.fill();}
              if(f.open>0){
                ctx.globalCompositeOperation='destination-out';
                ctx.globalAlpha=f.open;ctx.fill();
                ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
              }
              if(!painted){
                painted=true;portal.style.display='block';
                backdrop.style.visibility='hidden';rotor.style.visibility='hidden';word.style.visibility='hidden';
              }
              if(t===1){finish();return;}
            }catch{finish();return;}
          }
          raf=requestAnimationFrame(animatePortal);
        };
      }else{
        finalAnimation=run(rotor,frames,2250,0,'linear');
        run(word,[{transform:'translate(-50%,0)',opacity:1},{transform:'translate(-50%,-14px) scale(.94)',opacity:0}],360,1880);
        // Gather in both axes around the logo, with the top and bottom
        // leading. Keep squeezing through the last fade frame: no hold.
        const closeStart=1905, closeDuration=345, huggingSize=width*1.42;
        const smooth=t=>t*t*(3-2*t);
        const closeFrames=Array.from({length:36},(_,i)=>{
          const t=i/35, progress=t+.17*Math.sin(Math.PI*t);
          const vertical=1-(1-progress**1.25)**4;
          const horizontal=smooth(Math.max(0,(progress-.12)/.88));
          const [,y]=samplePose((closeStart+closeDuration*t)/2250);
          const squeeze=1-.11*t**3;
          const w=squeeze*(overscan+horizontal*(huggingSize/vw-overscan));
          const h=squeeze*(overscan+vertical*(huggingSize/vh-overscan));
          return{offset:t,transform:`translate3d(0,${fixed(smooth(t)*(y-20))}px,0) scale(${fixed(w)},${fixed(h)})`};
        });
        run(backdrop,closeFrames,closeDuration,closeStart,'linear');
        run(layer,[{opacity:1},{opacity:0}],145,2105,'ease-in-out');
      }
      // Mount only when the first-frame transforms and SVG strokes are ready.
      document.documentElement.dataset.sarfoIntroRunning='';
      document.body.append(layer); mounted=true;
      finalAnimation.onfinish=finish;
      if(animatePortal)raf=requestAnimationFrame(animatePortal);
      const opt={capture:true,passive:true,signal:controller.signal};
      for(const event of ['pointerdown','touchstart','keydown','wheel']) window.addEventListener(event,e=>{if(e.isTrusted) finish();},opt);
      window.addEventListener('pagehide',finish,opt);
      window.addEventListener('orientationchange',finish,opt);
      document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')finish();},opt);
      motion.addEventListener?.('change',finish,opt);
      timeout=setTimeout(finish,usePortal?3500:2450);
      return true;
    } catch { finish(); return false; }
  };
})();
