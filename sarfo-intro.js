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
    layer.style.cssText='position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:2147483647';
    const backdrop = document.createElement('div');
    backdrop.style.cssText='position:absolute;inset:0';
    // A luminance mask reveals the real page, not a colored circle over it.
    const diagonal=(vw+vh)/4;
    const overscan=1.22;
    const squircle=Array.from({length:128},(_,i)=>{
      const a=i*Math.PI/64,x=Math.cos(a),y=Math.sin(a);
      const edge=v=>(Math.sign(v)*Math.sqrt(Math.abs(v))).toFixed(5);
      return edge(x)+','+edge(y);
    }).join(' ');
    const foldStart=`translate(${cx}px,${cy}px) scale(${vw*overscan/2},${vh*overscan/2})`;
    backdrop.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 ${vw} ${vh}" preserveAspectRatio="none" style="display:block"><defs><linearGradient id="sarfo-splash-gradient" gradientUnits="userSpaceOnUse" x1="${cx-diagonal}" y1="${cy-diagonal}" x2="${cx+diagonal}" y2="${cy+diagonal}"><stop stop-color="#2fe0a5"/><stop offset="1" stop-color="#0ea5e9"/></linearGradient><clipPath id="sarfo-splash-fold" clipPathUnits="userSpaceOnUse"><polygon data-fold points="${squircle}" style="transform-box:view-box;transform-origin:0px 0px;transform:${foldStart}"/></clipPath><mask id="sarfo-splash-iris" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="0" y="0" width="${vw}" height="${vh}" style="mask-type:luminance"><rect width="${vw}" height="${vh}" fill="#fff"/><circle data-iris r="1" fill="#000" opacity="0" style="transform-box:view-box;transform-origin:0px 0px"/></mask></defs><g mask="url(#sarfo-splash-iris)"><rect width="${vw}" height="${vh}" fill="url(#sarfo-splash-gradient)" clip-path="url(#sarfo-splash-fold)"/></g></svg>`;
    const aperture=backdrop.querySelector('[data-iris]'), fold=backdrop.querySelector('[data-fold]');
    const rotor = document.createElement('div');
    rotor.style.cssText='position:absolute;transform-origin:center;will-change:transform,opacity';
    Object.assign(rotor.style,{width:width+'px',height:height+'px',left:cx-width/2+'px',top:cy-height/2-20+'px'});
    rotor.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="88 132 336 248" width="100%" height="100%" style="display:block;width:100%;height:100%;overflow:visible;stroke:none"><g fill="none" stroke="#04231c" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" style="stroke-dasharray:1 2;stroke-dashoffset:.95" d="M146 200L366 148A40 40 0 0 1 406 188V324A40 40 0 0 1 366 364H146A40 40 0 0 1 106 324V240A40 40 0 0 1 146 200Z" stroke-width="36"/><path pathLength="1" style="stroke-dasharray:1 2;stroke-dashoffset:1;opacity:0" d="M128 260L386 201" stroke-width="28"/></g><circle cx="332" cy="300" r="20" fill="#04231c" opacity="0"/></svg>';
    layer.append(backdrop,rotor);
    const word = document.createElement('div');
    const wordWidth=width*.96;
    word.style.cssText='position:absolute;transform:translateX(-50%);will-change:opacity';
    Object.assign(word.style,{left:cx+'px',top:cy-20+height/2+19+'px',width:wordWidth+'px',height:wordWidth*32/156+'px'});
    word.innerHTML='<svg viewBox="0 0 156 32" width="100%" height="100%" style="display:block;width:100%;height:100%;overflow:visible;stroke:none" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="#04231c" stroke-width="4.1" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="M23 6Q20 3 12 3Q4 3 4 10Q4 14 13 16Q23 18 23 23Q23 29 13 29Q6 29 2 25"/><path pathLength="1" d="M33 29L44 3L55 29M37 21H51"/><path pathLength="1" d="M65 29V3H75Q85 3 85 10Q85 17 75 17H65M75 17L86 29"/><path pathLength="1" d="M97 29V3H118M97 15H114"/><path pathLength="1" d="M153 16C153 8 148 3 141 3C134 3 129 8 129 16C129 24 134 29 141 29C148 29 153 24 153 16Z"/></g></svg>';
    layer.append(word);
    const letters=[...word.querySelectorAll('path')];
    letters.forEach(p=>{p.style.strokeDasharray='1 2';p.style.strokeDashoffset='1';});
    const [body, strap, dot] = rotor.querySelectorAll('path,circle');
    for(const p of [body,strap]) p.style.strokeDasharray='1 2';
    const jobs=[], controller=new AbortController();
    let done=false, mounted=false, timeout;
    function finish(){
      if(done) return;
      done=true; clearTimeout(timeout); controller.abort();
      if(mounted){delete document.documentElement.dataset.sarfoIntroRunning; layer.remove();}
      jobs.forEach(j=>j.cancel()); onDone?.();
    }
    function run(el,frames,duration,delay=0,easing='cubic-bezier(.28,.12,.18,1)',fill='both'){
      const a=el.animate(frames,{duration,delay,easing,fill});
      jobs.push(a); return a;
    }
    try {
      run(body,[{strokeDashoffset:.95},{strokeDashoffset:0}],1110);
      // A longer gap and an explicitly hidden initial stroke prevent a
      // round cap appearing at the distant end before the line is drawn.
      run(strap,[{strokeDashoffset:1,opacity:0},{strokeDashoffset:.96,opacity:1,offset:.08},{strokeDashoffset:0,opacity:1}],390,780);
      run(dot,[{opacity:0},{opacity:1}],145,1210);
      const pose=(x,y,ry,rx,rz,w,h)=>`translate(${x}px,${y}px) perspective(400px) rotateY(${ry}deg) rotateX(${rx}deg) rotateZ(${rz}deg) scale(${w},${h})`;
      // Original poses and timing landmarks. Share tangents across segments so
      // a change in easing cannot introduce a speed snap between two poses.
      const settle=1600,hold=1000,exitAt=settle+hold,exitDuration=470;
      const stops=[0,.31*2250/settle,.86,1],poses=[
        [width*.22,height*.19,-34,15,-15,4.1,4.1],
        [width*.04,height*.07,-19,6,-7,2.34,2.34],
        [0,0,-2,1,-1,1.13,1.13],
        [0,0,0,0,0,1,1]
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

      run(rotor,frames,settle,0,'linear');
      letters.forEach((p,k)=>run(p,[{strokeDashoffset:1,opacity:0},{strokeDashoffset:1,opacity:1,offset:.06},{strokeDashoffset:0,opacity:1}],300,760+k*80));
      run(word,[{opacity:1},{opacity:0}],140,exitAt,'ease-out');

      // Center the camera on the actual ink dot in the original viewBox.
      const dotX=(332-256)*width/336, dotY=(300-256)*width/336, dotRadius=20*width/336;
      const fullRadius=Math.hypot(cx,cy)+4;
      const zoomFrames=[],irisFrames=[],foldFrames=[];
      const smooth=t=>t*t*(3-2*t);
      for(let i=0;i<=40;i++){
        const t=i/40, ease=smooth(t);
        const moveX=-dotX*ease, moveY=(20-dotY)*ease;
        const radius=t<=.6
          ? dotRadius+width*.12*smooth(t/.6)
          : dotRadius+width*.12+(fullRadius-dotRadius-width*.12)*smooth((t-.6)/.4);
        const horizontal=smooth(Math.max(0,(t-.13)/.87));
        const vertical=smooth(t+.2*Math.sin(Math.PI*t));
        const target=width*.72*(1-.08*t**3);
        const w=vw*overscan/2*(1-horizontal)+target*horizontal;
        const h=vh*overscan/2*(1-vertical)+target*vertical;
        const gather=smooth(t);
        foldFrames.push({offset:t,transform:`translate(${fixed(cx+gather*(dotX+moveX))}px,${fixed(cy+gather*(-20+dotY+moveY))}px) scale(${fixed(w)},${fixed(h)})`});
        const zoom=radius/dotRadius;
        irisFrames.push({offset:t,opacity:1,transform:`translate(${fixed(cx+dotX+moveX)}px,${fixed(cy-20+dotY+moveY)}px) scale(${fixed(radius)})`});
        const alpha=1-Math.min(1,Math.max(0,(t-.08)/.28));
        zoomFrames.push({offset:t,opacity:alpha,transform:pose(fixed(moveX+(1-zoom)*dotX),fixed(moveY+(1-zoom)*dotY),0,0,0,fixed(zoom),fixed(zoom))});
      }
      run(dot,[{opacity:0},{opacity:0}],exitDuration,exitAt,'linear','forwards');
      run(rotor,zoomFrames,exitDuration,exitAt,'linear','forwards');
      run(fold,foldFrames,exitDuration,exitAt,'linear','forwards');
      const iris=run(aperture,irisFrames,exitDuration,exitAt,'linear','forwards');
      // Mount only when the first-frame transforms and SVG strokes are ready.
      document.documentElement.dataset.sarfoIntroRunning='';
      document.body.append(layer); mounted=true;
      iris.onfinish=finish;
      const opt={capture:true,passive:true,signal:controller.signal};
      for(const event of ['pointerdown','touchstart','keydown','wheel']) window.addEventListener(event,e=>{if(e.isTrusted) finish();},opt);
      window.addEventListener('pagehide',finish,opt);
      window.addEventListener('orientationchange',finish,opt);
      document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')finish();},opt);
      motion.addEventListener?.('change',finish,opt);
      timeout=setTimeout(finish,exitAt+exitDuration+200);
      return true;
    } catch { finish(); return false; }
  };
})();
