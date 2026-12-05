(() => {
  window.sarfoIntro = (target = document.querySelector('.logo2 .mark'), onDone) => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    if (!target || !Element.prototype.animate || motion.matches ||
        document.visibilityState === 'hidden' || document.querySelector('[data-sarfo-intro]')) return false;
    const rect = target.getBoundingClientRect();
    if (!rect.width || !rect.height || rect.bottom < 0 || rect.top > innerHeight) return false;
    const cx = innerWidth/2, cy = innerHeight/2;
    const width = Math.min(innerWidth*.29, 118), height = width*248/336;
    const layer = document.createElement('div');
    layer.dataset.sarfoIntro = '';
    layer.setAttribute('aria-hidden','true');
    layer.style.cssText='position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:2147483647';
    const backdrop = document.createElement('div');
    backdrop.style.cssText='position:absolute;inset:0;background:linear-gradient(135deg,#2fe0a5,#0ea5e9);will-change:transform,opacity;transform-origin:center';
    const rotor = document.createElement('div');
    rotor.style.cssText='position:absolute;transform-origin:center;will-change:transform';
    Object.assign(rotor.style,{width:width+'px',height:height+'px',left:cx-width/2+'px',top:cy-height/2-20+'px'});
    rotor.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="88 132 336 248" width="100%" height="100%" style="display:block;width:100%;height:100%;overflow:visible;stroke:none"><g fill="none" stroke="#04231c" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:.95" d="M146 200L366 148A40 40 0 0 1 406 188V324A40 40 0 0 1 366 364H146A40 40 0 0 1 106 324V240A40 40 0 0 1 146 200Z" stroke-width="36"/><path pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:1" d="M128 260L386 201" stroke-width="28"/></g><circle cx="332" cy="300" r="20" fill="#04231c" opacity="0"/></svg>';
    layer.append(backdrop,rotor);
    const word = document.createElement('div');
    const wordWidth=width*.96;
    word.style.cssText='position:absolute;transform:translateX(-50%);will-change:opacity';
    Object.assign(word.style,{left:cx+'px',top:cy-20+height/2+19+'px',width:wordWidth+'px',height:wordWidth*32/156+'px'});
    word.innerHTML='<svg viewBox="0 0 156 32" width="100%" height="100%" style="display:block;width:100%;height:100%;overflow:visible;stroke:none" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="#04231c" stroke-width="4.1" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="M23 6Q20 3 12 3Q4 3 4 10Q4 14 13 16Q23 18 23 23Q23 29 13 29Q6 29 2 25"/><path pathLength="1" d="M33 29L44 3L55 29M37 21H51"/><path pathLength="1" d="M65 29V3H75Q85 3 85 10Q85 17 75 17H65M75 17L86 29"/><path pathLength="1" d="M97 29V3H118M97 15H114"/><path pathLength="1" d="M153 16C153 8 148 3 141 3C134 3 129 8 129 16C129 24 134 29 141 29C148 29 153 24 153 16Z"/></g></svg>';
    layer.append(word);
    const letters=[...word.querySelectorAll('path')];
    letters.forEach(p=>{p.style.strokeDasharray='1';p.style.strokeDashoffset='1';});
    const [body, strap, dot] = rotor.querySelectorAll('path,circle');
    for(const p of [body,strap]) p.style.strokeDasharray='1';
    const jobs=[], controller=new AbortController();
    let done=false, mounted=false, timeout;
    function finish(){
      if(done) return;
      done=true; clearTimeout(timeout); controller.abort();
      if(mounted){delete document.documentElement.dataset.sarfoIntroRunning; layer.remove();}
      jobs.forEach(j=>j.cancel()); onDone?.();
    }
    function run(el,frames,duration,delay=0,easing='cubic-bezier(.28,.12,.18,1)'){
      const a=el.animate(frames,{duration,delay,easing,fill:'both'});
      jobs.push(a); return a;
    }
    try {
      run(body,[{strokeDashoffset:.95},{strokeDashoffset:0}],1110);
      run(strap,[{strokeDashoffset:1},{strokeDashoffset:0}],390,780);
      run(dot,[{opacity:0},{opacity:1}],145,1210);
      const dx=rect.left+rect.width/2-cx, dy=rect.top+rect.height/2-cy+20;
      // The header's square SVG preserves its viewBox aspect ratio. Land at
      // the same visible size, not the full height of its square container.
      const scale=Math.min(rect.width/width,rect.height/height);
      const pose=(x,y,ry,rx,rz,w,h)=>`translate(${x}px,${y}px) perspective(400px) rotateY(${ry}deg) rotateX(${rx}deg) rotateZ(${rz}deg) scale(${w},${h})`;
      // Original poses and timing landmarks. Share tangents across segments so
      // a change in easing cannot introduce a speed snap between two poses.
      const stops=[0,.31,.64,.81,1],poses=[
        [width*.22,height*.19,-34,15,-15,4.1,4.1],
        [width*.04,height*.07,-19,6,-7,2.34,2.34],
        [dx*.06,dy*.045,-2,1,-1,1.13,1.13],
        [dx*.39,dy*.39,0,0,0,.78,.78],
        [dx,dy,0,0,0,scale,scale]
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

      // Only at the handoff, match the destination tile so the dark mark
      // does not fade into the dark screen while the backdrop recedes.
      const tile=target.getTileRect?.();
      if(tile?.width&&tile?.height){
        const landing=document.createElement('div');
        Object.assign(landing.style,{
          position:'absolute',left:`${width/2+(tile.left-(rect.left+rect.width/2))/scale}px`,top:`${height/2+(tile.top-(rect.top+rect.height/2))/scale}px`,
          width:`${tile.width/scale}px`,height:`${tile.height/scale}px`,
          borderRadius:`${(target.getTileRadius?.()||16)/scale}px`,
          background:'linear-gradient(135deg,#2fe0a5,#0ea5e9)',opacity:'0',willChange:'opacity'
        });
        rotor.prepend(landing);
        run(landing,[{opacity:0},{opacity:1}],270,1905,'ease-in-out');
      }
      const flight=run(rotor,frames,2250,0,'linear');
      letters.forEach((p,k)=>run(p,[{strokeDashoffset:1,opacity:0},{strokeDashoffset:1,opacity:1,offset:.06},{strokeDashoffset:0,opacity:1}],300,760+k*80));
      run(word,[{transform:'translate(-50%,0)',opacity:1},{transform:'translate(-50%,-14px) scale(.94)',opacity:0}],360,1650);
      const targetTile=tile?.width&&tile?.height?tile:rect;
      const centerX=targetTile.left+targetTile.width/2-cx,
        centerY=targetTile.top+targetTile.height/2-cy;
      const closeFrames=Array.from({length:23},(_,i)=>{
        const t=i/22, smooth=v=>v*v*(3-2*v), follow=smooth(t),
            fade=Math.min(1,Math.max(0,(t-.28)/.66)),[x,y]=samplePose((1905+345*t)/2250);
        const tx=follow*(x+follow*(centerX-dx)),ty=follow*(y-20+follow*(centerY-(dy-20)));
        const w=1+follow*(targetTile.width/innerWidth-1),q=1+follow*(targetTile.height/innerHeight-1);
        return{offset:t,transform:`translate3d(${fixed(tx)}px,${fixed(ty)}px,0) scale(${fixed(w)},${fixed(q)})`,opacity:1-smooth(fade)};
      });
      run(backdrop,closeFrames,345,1905,'linear');
      // Mount only when the first-frame transforms and SVG strokes are ready.
      document.documentElement.dataset.sarfoIntroRunning='';
      document.body.append(layer); mounted=true;
      flight.onfinish=finish;
      const opt={capture:true,passive:true,signal:controller.signal};
      for(const event of ['pointerdown','touchstart','keydown','wheel']) window.addEventListener(event,e=>{if(e.isTrusted) finish();},opt);
      window.addEventListener('pagehide',finish,opt);
      window.addEventListener('orientationchange',finish,opt);
      document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')finish();},opt);
      motion.addEventListener?.('change',finish,opt);
      timeout=setTimeout(finish,2450);
      return true;
    } catch { finish(); return false; }
  };
})();
