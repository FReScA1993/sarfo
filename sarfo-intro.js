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
    backdrop.style.cssText='position:absolute;inset:0;background:linear-gradient(135deg,#2fe0a5,#0ea5e9)';
    const rotor = document.createElement('div');
    rotor.style.cssText='position:absolute;transform-origin:center;will-change:transform';
    Object.assign(rotor.style,{width:width+'px',height:height+'px',left:cx-width/2+'px',top:cy-height/2-20+'px'});
    rotor.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="88 132 336 248" width="100%" height="100%" style="display:block;width:100%;height:100%;overflow:visible;stroke:none"><g fill="none" stroke="#04231c" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="M146 200L366 148A40 40 0 0 1 406 188V324A40 40 0 0 1 366 364H146A40 40 0 0 1 106 324V240A40 40 0 0 1 146 200Z" stroke-width="36"/><path pathLength="1" d="M128 260L386 201" stroke-width="28"/></g><circle cx="332" cy="300" r="20" fill="#04231c"/></svg>';
    layer.append(backdrop,rotor); document.body.append(layer); document.documentElement.dataset.sarfoIntroRunning='';
    const word = document.createElement('div');
    const wordWidth=width*.96;
    word.style.cssText='position:absolute;transform:translateX(-50%)';
    Object.assign(word.style,{left:cx+'px',top:cy-20+height/2+19+'px',width:wordWidth+'px',height:wordWidth*32/156+'px'});
    word.innerHTML='<svg viewBox="0 0 156 32" width="100%" height="100%" style="display:block;width:100%;height:100%;overflow:visible;stroke:none" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="#04231c" stroke-width="4.1" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="M23 6Q20 3 12 3Q4 3 4 10Q4 14 13 16Q23 18 23 23Q23 29 13 29Q6 29 2 25"/><path pathLength="1" d="M33 29L44 3L55 29M37 21H51"/><path pathLength="1" d="M65 29V3H75Q85 3 85 10Q85 17 75 17H65M75 17L86 29"/><path pathLength="1" d="M97 29V3H118M97 15H114"/><path pathLength="1" d="M153 16C153 8 148 3 141 3C134 3 129 8 129 16C129 24 134 29 141 29C148 29 153 24 153 16Z"/></g></svg>';
    layer.append(word);
    const letters=[...word.querySelectorAll('path')];
    letters.forEach(p=>{p.style.strokeDasharray='1';p.style.strokeDashoffset='1';});
    const [body, strap, dot] = rotor.querySelectorAll('path,circle');
    for(const p of [body,strap]) p.style.strokeDasharray='1';
    const jobs=[], controller=new AbortController();
    let done=false, timeout;
    function finish(){
      if(done) return;
      done=true; clearTimeout(timeout); controller.abort();
      jobs.forEach(j=>j.cancel()); layer.remove(); delete document.documentElement.dataset.sarfoIntroRunning; onDone?.();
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
      const pose=(x,y,ry,rx,rz,sx,sy=sx)=>`translate(${x}px,${y}px) perspective(400px) rotateY(${ry}deg) rotateX(${rx}deg) rotateZ(${rz}deg) scale(${sx},${sy})`;
      // One uninterrupted transform, including the final docking motion.
      const flight=run(rotor,[
        {transform:pose(width*.22,height*.19,-34,15,-15,4.1),offset:0,easing:'cubic-bezier(.24,.15,.55,.75)'},
        {transform:pose(width*.04,height*.07,-19,6,-7,2.34),offset:.31,easing:'cubic-bezier(.22,.30,.65,.77)'},
        {transform:pose(dx*.06,dy*.045,-2,1,-1,1.13),offset:.64,easing:'cubic-bezier(.33,.31,.63,.64)'},
        {transform:pose(dx*.39,dy*.39,0,0,0,.78),offset:.81,easing:'cubic-bezier(.21,.32,.42,1)'},
        {transform:pose(dx,dy,0,0,0,rect.width/width,rect.height/height),offset:1}
      ],2250,0,'linear');
      letters.forEach((p,k)=>run(p,[{strokeDashoffset:1,opacity:0},{strokeDashoffset:1,opacity:1,offset:.06},{strokeDashoffset:0,opacity:1}],300,760+k*80));
      run(word,[{transform:'translate(-50%,0)',opacity:1},{transform:'translate(-50%,-14px) scale(.94)',opacity:0}],360,1650);
      run(backdrop,[{opacity:1},{opacity:0}],425,1810);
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
