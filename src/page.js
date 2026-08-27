/* ================= HERO: relogio, barra e showreel ================= */
(function(){
  /* relogio ao vivo */
  const el=document.getElementById('clk');
  if(el){
    const tick=()=>{ el.textContent='agora '+new Date().toLocaleTimeString('pt-BR',{hour12:false}); };
    tick(); setInterval(tick,1000);
  }

  /* a barra fica escura enquanto esta sobre o hero */
  const bar=document.querySelector('header.bar'), hero=document.querySelector('.hero');
  if(bar&&hero){
    let q=false;
    const upd=()=>{ q=false; bar.classList.toggle('on-hero', scrollY < hero.offsetHeight-64); };
    addEventListener('scroll',()=>{ if(!q){ q=true; requestAnimationFrame(upd); } },{passive:true});
    addEventListener('resize',upd); upd();
  }

  /* showreel em tela cheia (um iframe rodando por vez) */
  const card=document.getElementById('reel'), full=document.getElementById('reelFull'),
        fr=document.getElementById('reelFullFrame'), x=document.getElementById('reelX');
  if(card&&full&&fr){
    const open=()=>{ fr.src='demo.html'; full.classList.add('open'); document.body.style.overflow='hidden'; };
    const close=()=>{ full.classList.remove('open'); fr.removeAttribute('src'); document.body.style.overflow=''; };
    card.addEventListener('click',open);
    card.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); open(); } });
    if(x) x.addEventListener('click',close);
    full.addEventListener('click',e=>{ if(e.target===full) close(); });
    addEventListener('keydown',e=>{ if(e.key==='Escape'&&full.classList.contains('open')) close(); });
  }
})();

function toast(msg){const t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('show'),2400);}

/* ================= sample "photograph" generator ================= */
function paintPhoto(canvas, seed){
  const ctx=canvas.getContext('2d'), w=canvas.width, h=canvas.height;
  let s=seed||7; const rnd=()=>{s=(s*1103515245+12345)&0x7fffffff; return s/0x7fffffff;};
  // sky-to-earth duotone gradient
  const g=ctx.createLinearGradient(0,0,w*0.3,h);
  g.addColorStop(0,'#20303f'); g.addColorStop(.45,'#4a4a55'); g.addColorStop(.7,'#9a7f68'); g.addColorStop(1,'#c9a882');
  ctx.fillStyle=g; ctx.fillRect(0,0,w,h);
  // sun glow
  const sx=w*(.6+rnd()*.2), sy=h*(.28+rnd()*.15);
  const rg=ctx.createRadialGradient(sx,sy,10,sx,sy,w*.5);
  rg.addColorStop(0,'rgba(255,236,190,.85)'); rg.addColorStop(.4,'rgba(255,200,140,.28)'); rg.addColorStop(1,'rgba(255,200,140,0)');
  ctx.fillStyle=rg; ctx.fillRect(0,0,w,h);
  // hills
  for(let l=0;l<4;l++){
    ctx.beginPath(); ctx.moveTo(0,h);
    const base=h*(.55+l*.11), amp=18+l*10;
    for(let x=0;x<=w;x+=12){ctx.lineTo(x, base+Math.sin(x*0.012+l*1.7+rnd()*.4)*amp);}
    ctx.lineTo(w,h); ctx.closePath();
    const sh=30+l*14; ctx.fillStyle=`rgba(${sh},${sh-6},${sh+8},${.55-l*.05})`; ctx.fill();
  }
  // grain
  const img=ctx.getImageData(0,0,w,h), d=img.data;
  for(let i=0;i<d.length;i+=4){const n=(rnd()-.5)*16; d[i]+=n; d[i+1]+=n; d[i+2]+=n;}
  ctx.putImageData(img,0,0);
}
/* ===== PAIN: a mesma foto duas vezes. A esquerda ganha uma camada por cima;
   a direita recebe o selo, que entra e some. Passar o mouse raspa uma e revela a outra. ===== */
(function(){
  const A=document.getElementById('painA'), B=document.getElementById('painB');
  if(!A||!B) return;
  const MOV=document.documentElement.classList.contains('scrub');
  const ax=A.getContext('2d'), bx=B.getContext('2d'), W=A.width, H=A.height;
  const ease=k=>1-Math.pow(1-k,3);

  paintPhoto(A,13); paintPhoto(B,13);
  const keep=c=>{const o=document.createElement('canvas');o.width=c.width;o.height=c.height;
                 o.getContext('2d').drawImage(c,0,0); return o;};
  const cleanA=keep(A), cleanB=keep(B);

  /* a marca d'agua mora numa camada propria: e o que permite raspa-la */
  const layer=document.createElement('canvas'); layer.width=W; layer.height=H;
  const lx=layer.getContext('2d');
  const TILES=[];
  for(let y=-H;y<H;y+=90) for(let x=-W;x<W;x+=280){
    const r=Math.sin(TILES.length*12.9898)*43758.5453;
    TILES.push({x,y,r:r-Math.floor(r)});
  }

  /* os pontos como padrao: um arco por celula, nao milhares por quadro */
  const cell=document.createElement('canvas'); cell.width=cell.height=11;
  const cc=cell.getContext('2d'); cc.fillStyle='rgba(127,191,151,.95)';
  cc.beginPath(); cc.arc(5.5,5.5,1.3,0,7); cc.fill();
  const dots=bx.createPattern(cell,'repeat');

  const erase=(c,x,y,r)=>{ c.save(); c.globalCompositeOperation='destination-out';
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'#000'); g.addColorStop(.72,'rgba(0,0,0,.97)'); g.addColorStop(1,'rgba(0,0,0,0)');
    c.fillStyle=g; c.fillRect(0,0,W,H); c.restore(); };

  /* p: o quanto a camada ja assentou. hole: por onde o cursor esta raspando */
  function paintA(p,hole){
    lx.clearRect(0,0,W,H);
    lx.save(); lx.translate(W/2,H/2); lx.rotate(-Math.PI/7);
    lx.font='bold 46px "Hanken Grotesk", sans-serif'; lx.fillStyle='#fff'; lx.textAlign='center';
    TILES.forEach(t=>{
      const d=(p-t.r*.42)/.58; if(d<=0) return;
      const e=ease(Math.min(1,d));
      lx.save(); lx.globalAlpha=.5*e;
      lx.translate(t.x, t.y+(1-e)*38*(t.r>.5?1:-1));
      lx.rotate((1-e)*(t.r-.5)*.55);
      lx.fillText('© AMOSTRA',0,0); lx.restore();
    });
    lx.restore();
    if(hole) erase(lx,hole.x,hole.y,hole.r);
    ax.drawImage(cleanA,0,0); ax.drawImage(layer,0,0);
  }

  /* band: a varredura descendo, e que nao deixa marca. hole: o selo revelado sob o cursor */
  function paintB(band,hole){
    bx.drawImage(cleanB,0,0);
    const strip=(y0,y1,a)=>{ bx.save(); bx.beginPath(); bx.rect(0,y0,W,y1-y0); bx.clip();
      bx.globalAlpha=a; bx.fillStyle=dots; bx.fillRect(0,0,W,H); bx.restore(); };
    if(band!=null){
      const bh=H*.34, top=-bh+band*(H+bh), n=12;
      for(let i=0;i<n;i++){
        const a=Math.sin((i+.5)/n*Math.PI);
        strip(top+bh*i/n, top+bh*(i+1)/n, .92*a);
      }
    }
    if(hole){
      bx.save(); bx.beginPath(); bx.arc(hole.x,hole.y,hole.r,0,7); bx.clip();
      bx.globalAlpha=.88; bx.fillStyle=dots; bx.fillRect(0,0,W,H); bx.restore();
    }
  }

  let pA=MOV?0:1, holeA=null, holeB=null, bandT=null, raf=0;
  const IN=900, LAG=200, RAD=150;
  let t0=0;

  const render=now=>{
    raf=0;
    if(t0){
      const e=now-t0;
      if(MOV && e<IN) pA=e/IN; else pA=1;
      bandT = (MOV && e>LAG && e<LAG+IN) ? (e-LAG)/IN : null;
      if(e<LAG+IN+40) raf=requestAnimationFrame(render); else t0=0;
    }
    paintA(pA,holeA); paintB(bandT,holeB);
  };
  const kick=()=>{ if(!raf) raf=requestAnimationFrame(render); };

  paintA(pA,null); paintB(null,null);

  /* dispara quando a dupla entra na tela: uma coisa se poe, a outra se dissolve */
  const cmp=A.closest('.compare');
  if(MOV && cmp && 'IntersectionObserver' in window){
    const io=new IntersectionObserver(es=>{
      if(es[0].isIntersecting){ t0=performance.now(); kick(); io.disconnect(); }
    },{threshold:.3});
    io.observe(cmp);
  }

  /* raspar a marca / revelar o selo */
  const track=(cv,set)=>{
    cv.addEventListener('mousemove',e=>{
      const r=cv.getBoundingClientRect();
      set({x:(e.clientX-r.left)*W/r.width, y:(e.clientY-r.top)*H/r.height, r:RAD});
      kick();
    });
    cv.addEventListener('mouseleave',()=>{ set(null); kick(); });
  };
  track(A,v=>holeA=v); track(B,v=>holeB=v);
})();

/* Hero: o scanner. Percorre a figura sozinho; sob o mouse, obedece ao mouse;
   parado, volta ao passeio pelo ponto mais proximo. */
(function(){
  const hero=document.querySelector('.hero'), hp=document.getElementById('heroPhoto');
  const fx=hp&&hp.querySelector('.photo-fx'), img=document.getElementById('heroBg');
  if(!hero||!hp||!fx||!img) return;
  /* .scrub e quem manda: segue o sistema, mas ?motion=1 do usuario tem prioridade */
  const MOV=document.documentElement.classList.contains('scrub');

  /* as paradas, em fracao da figura recortada */
  const TOUR=[
    {x:.46, y:.060, hold: 520},   // alto da cabeca
    {x:.51, y:.095, hold: 520},   // coque
    {x:.37, y:.110, hold: 950},   // rosto
    {x:.49, y:.180, hold: 520},   // ombro
    {x:.41, y:.240, hold: 640},   // peito
    {x:.19, y:.300, hold:1150}    // buque
  ];
  const TRAVEL=1150, BLEND=900, IDLE=1600;
  const seg=TOUR.map(p=>p.hold+TRAVEL), cycle=seg.reduce((a,b)=>a+b,0);
  const startOf=i=>seg.slice(0,i).reduce((a,b)=>a+b,0);
  const ease=k=>k<.5 ? 4*k*k*k : 1-Math.pow(-2*k+2,3)/2;

  const tourPos=t=>{
    t=((t%cycle)+cycle)%cycle;
    for(let i=0;i<TOUR.length;i++){
      if(t<TOUR[i].hold) return TOUR[i];
      t-=TOUR[i].hold;
      if(t<TRAVEL){
        const a=TOUR[i], b=TOUR[(i+1)%TOUR.length], k=ease(t/TRAVEL);
        return {x:a.x+(b.x-a.x)*k, y:a.y+(b.y-a.y)*k};
      }
      t-=TRAVEL;
    }
    return TOUR[0];
  };

  /* copia minuscula da figura, so para consultar o alfa sob o cursor */
  let hit=null;
  const buildHit=()=>{
    if(!img.naturalWidth) return;
    const w=160, h=Math.round(w*img.naturalHeight/img.naturalWidth);
    const c=document.createElement('canvas'); c.width=w; c.height=h;
    const cx=c.getContext('2d',{willReadFrequently:true});
    cx.drawImage(img,0,0,w,h);
    try{ hit={w,h,d:cx.getImageData(0,0,w,h).data}; }catch(e){ hit=null; }
  };
  img.complete ? buildHit() : img.addEventListener('load',buildHit,{once:true});

  /* onde a figura de fato cai dentro do .photo-fx (contain, ancorado em 50% 100%) */
  const frame=()=>{
    const r=fx.getBoundingClientRect();
    const s=Math.min(r.width/img.naturalWidth, r.height/img.naturalHeight);
    const w=img.naturalWidth*s, h=img.naturalHeight*s;
    return {r, ox:(r.width-w)/2, oy:r.height-h, w, h};
  };

  let mode=MOV?'auto':'still', live=false, run=0, idle=0, tourOff=0;
  let cur={x:TOUR[0].x, y:TOUR[0].y}, from=null, to=null, t0=0, backTo=0;

  const tick=()=>{ if(!run && live && mode!=='still' && mode!=='mouse') run=requestAnimationFrame(draw); };

  const toAuto=()=>{
    /* sem movimento permitido o scanner nao passeia: descansa no rosto */
    if(!MOV){ mode='still'; cur={x:TOUR[2].x,y:TOUR[2].y}; place(cur); return; }
    let k=0, best=Infinity;
    TOUR.forEach((p,i)=>{ const d=(p.x-cur.x)**2+(p.y-cur.y)**2; if(d<best){best=d;k=i;} });
    from={...cur}; to=TOUR[k]; backTo=k; t0=performance.now(); mode='blend'; tick();
  };

  function place(p){
    const f=frame(), bx=f.ox+p.x*f.w, by=f.oy+p.y*f.h, hr=hp.getBoundingClientRect();
    hp.classList.add('scanning');
    hp.style.setProperty('--mx', bx+'px');
    hp.style.setProperty('--my', by+'px');
    hp.style.setProperty('--rx', (f.r.left-hr.left+bx)+'px');
    hp.style.setProperty('--ry', (f.r.top -hr.top +by)+'px');
  }

  function draw(now){
    run=0;
    if(mode==='blend'){
      const k=Math.min(1,(now-t0)/BLEND), e=ease(k);
      cur={x:from.x+(to.x-from.x)*e, y:from.y+(to.y-from.y)*e};
      if(k>=1){ mode='auto'; tourOff=now-startOf(backTo); }
    } else if(mode==='auto'){
      cur=tourPos(now-tourOff);
    } else return;
    place(cur); tick();
  }

  /* parado, ainda assim marcado: o scanner fica no rosto */
  function rest(){ cur={x:TOUR[2].x, y:TOUR[2].y}; place(cur); }

  hero.addEventListener('mousemove',e=>{
    const f=frame();
    const x=e.clientX-f.r.left-f.ox, y=e.clientY-f.r.top-f.oy;
    let on = x>=0 && y>=0 && x<f.w && y<f.h;
    if(on && hit){
      const i=(Math.floor(y/f.h*hit.h) * hit.w + Math.floor(x/f.w*hit.w))*4+3;
      on = hit.d[i]>40;
    }
    if(!on) return;                       /* fora dela, o passeio segue sozinho */
    mode='mouse'; if(run){cancelAnimationFrame(run); run=0;}
    cur={x:x/f.w, y:y/f.h}; place(cur);
    clearTimeout(idle); idle=setTimeout(toAuto,IDLE);
  });
  hero.addEventListener('mouseleave',()=>{ clearTimeout(idle); if(mode==='mouse') toAuto(); });

  /* so gasta quadro com o hero na tela e a aba a vista */
  const setLive=v=>{
    if(v===live) return; live=v;
    if(v){ mode==='still' ? rest() : tick(); }
    else if(run){ cancelAnimationFrame(run); run=0; }
  };
  if('IntersectionObserver' in window){
    new IntersectionObserver(es=>setLive(es[0].isIntersecting && !document.hidden),{threshold:0}).observe(hero);
  } else setLive(true);
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) setLive(false);
    else if(hero.getBoundingClientRect().bottom>0) setLive(true); });
})();

/* ================= WATERMARK ENGINE ================= */
const MAGIC0=0x4C, MAGIC1=0x54, VER=1, BLOCK_BYTES=256, BLOCK_BITS=BLOCK_BYTES*8;
const enc=new TextEncoder(), dec=new TextDecoder();

function buildBlock(str){
  const p=enc.encode(str);
  if(p.length>BLOCK_BYTES-5) throw new Error('payload longo');
  const b=new Uint8Array(BLOCK_BYTES);
  b[0]=MAGIC0;b[1]=MAGIC1;b[2]=VER;b[3]=(p.length>>8)&255;b[4]=p.length&255;b.set(p,5);
  return b;
}
function blockBits(b){const bits=new Uint8Array(BLOCK_BITS);for(let i=0;i<b.length;i++)for(let j=0;j<8;j++)bits[i*8+j]=(b[i]>>(7-j))&1;return bits;}
function embed(imgData,str){
  const bits=blockBits(buildBlock(str)), d=imgData.data; let k=0;
  for(let i=0;i<d.length;i++){if((i&3)===3)continue; d[i]=(d[i]&0xFE)|bits[k%BLOCK_BITS]; k++;}
  return Math.floor(k/BLOCK_BITS);
}
function extract(imgData){
  const d=imgData.data, ones=new Uint32Array(BLOCK_BITS), tot=new Uint32Array(BLOCK_BITS); let k=0;
  for(let i=0;i<d.length;i++){if((i&3)===3)continue; const pos=k%BLOCK_BITS; if(d[i]&1)ones[pos]++; tot[pos]++; k++;}
  const bytes=new Uint8Array(BLOCK_BYTES);
  for(let bi=0;bi<BLOCK_BYTES;bi++){let v=0;for(let j=0;j<8;j++){const pos=bi*8+j;const bit=(tot[pos]>0&&ones[pos]*2>=tot[pos])?1:0;v=(v<<1)|bit;}bytes[bi]=v;}
  const reps=Math.floor(k/BLOCK_BITS);
  if(bytes[0]!==MAGIC0||bytes[1]!==MAGIC1) return {ok:false,reps};
  const len=(bytes[3]<<8)|bytes[4];
  if(len<=0||len>BLOCK_BYTES-5) return {ok:false,reps};
  let agree=0,cnt=0;
  for(let bi=0;bi<5+len;bi++)for(let j=0;j<8;j++){const pos=bi*8+j;if(tot[pos]>0){agree+=Math.max(ones[pos],tot[pos]-ones[pos])/tot[pos];cnt++;}}
  let payload; try{payload=dec.decode(bytes.slice(5,5+len));}catch(e){return{ok:false,reps};}
  return {ok:true,reps,confidence:cnt?agree/cnt:0,payload};
}

/* ================= ledger ================= */
function ledgerAdd(rec){try{const a=JSON.parse(localStorage.getItem('latente_ledger')||'[]');a.push(rec);localStorage.setItem('latente_ledger',JSON.stringify(a));}catch(e){}}
function ledgerFind(id){try{const a=JSON.parse(localStorage.getItem('latente_ledger')||'[]');return a.find(r=>r.t===id);}catch(e){return null;}}
function newId(){const c='0123456789ABCDEF';let r='';for(let i=0;i<4;i++)r+=c[Math.floor(Math.random()*16)];return 'A'+r;}

/* ================= tabs ================= */
const tabSeal=document.getElementById('tab-seal'),tabTrace=document.getElementById('tab-trace');
const panSeal=document.getElementById('panel-seal'),panTrace=document.getElementById('panel-trace');
function showTab(which){
  const seal=which==='seal';
  tabSeal.setAttribute('aria-selected',seal); tabTrace.setAttribute('aria-selected',!seal);
  panSeal.setAttribute('data-active',seal); panTrace.setAttribute('data-active',!seal);
}
tabSeal.onclick=()=>showTab('seal'); tabTrace.onclick=()=>showTab('trace');

/* ================= file → imageData ================= */
function fileToImageData(file){return new Promise((res,rej)=>{const img=new Image();img.onload=()=>{const c=document.createElement('canvas');const scale=Math.min(1,1400/Math.max(img.width,img.height));c.width=Math.round(img.width*scale)||img.width;c.height=Math.round(img.height*scale)||img.height;const x=c.getContext('2d');x.drawImage(img,0,0,c.width,c.height);res(x.getImageData(0,0,c.width,c.height));};img.onerror=()=>rej(new Error('imagem inválida'));img.src=URL.createObjectURL(file);});}
function sampleImageData(seed){const c=document.createElement('canvas');c.width=800;c.height=600;paintPhoto(c,seed);return c.getContext('2d').getImageData(0,0,800,600);}
function drawTo(stage,imgData,tag){const c=document.createElement('canvas');c.width=imgData.width;c.height=imgData.height;c.getContext('2d').putImageData(imgData,0,0);stage.innerHTML='';if(tag){const t=document.createElement('div');t.className='tag';t.textContent=tag;stage.appendChild(t);}stage.appendChild(c);return c;}

/* ================= SEAL flow ================= */
let sealOriginal=null, sealedData=null, sealedId=null;
const sealDrop=document.getElementById('sealDrop'),sealFile=document.getElementById('sealFile'),sealStage=document.getElementById('sealStage');
sealDrop.onclick=()=>sealFile.click();
sealFile.onchange=async e=>{const f=e.target.files[0];if(!f)return;try{sealOriginal=await fileToImageData(f);drawTo(sealStage,sealOriginal,'original');toast('Foto carregada.');}catch(err){toast(err.message);}};
;['dragover','dragleave','drop'].forEach(ev=>sealDrop.addEventListener(ev,e=>{e.preventDefault();sealDrop.classList.toggle('over',ev==='dragover');if(ev==='drop'&&e.dataTransfer.files[0]){sealFile.files=e.dataTransfer.files;sealFile.onchange({target:sealFile});}}));

document.getElementById('sealBtn').onclick=()=>{
  const base = sealOriginal || sampleImageData(Math.floor(Math.random()*999));
  if(!sealOriginal){sealOriginal=base;}
  sealedId=newId();
  const rec={t:sealedId, c:document.getElementById('fClient').value||'—', ch:document.getElementById('fChannel').value||'—', l:document.getElementById('fLicense').value||'—', d:new Date().toLocaleDateString('pt-BR')};
  const work=new ImageData(new Uint8ClampedArray(base.data),base.width,base.height);
  let reps;
  try{reps=embed(work, JSON.stringify(rec));}catch(err){toast(err.message);return;}
  sealedData=work; ledgerAdd(rec);
  drawTo(sealStage,work,'selada · idêntica');
  // delta stats
  let changed=0,maxd=0;for(let i=0;i<base.data.length;i++){if((i&3)===3)continue;const dd=Math.abs(base.data[i]-work.data[i]);if(dd){changed++;if(dd>maxd)maxd=dd;}}
  const pct=(100*changed/(base.data.length*0.75)).toFixed(0);
  document.getElementById('oId').textContent=sealedId;
  document.getElementById('oReps').textContent=reps.toLocaleString('pt-BR')+'×';
  document.getElementById('oDelta').textContent='≤ '+maxd+' nível · imperceptível';
  document.getElementById('sealOut').style.display='block';
  document.getElementById('sealActions').style.display='flex';
  resetDiff();
  toast('Imagem selada como '+sealedId);
};

/* o mesmo botao leva e traz: assinatura amplificada <-> foto selada */
const diffBtn=document.getElementById('diffBtn');
const DIFF_VER='Ver a assinatura (diferença ×60)', DIFF_VOLTAR='Ver a foto selada';
let diffOn=false;
function setDiff(on){
  diffOn=on;
  diffBtn.textContent = on ? DIFF_VOLTAR : DIFF_VER;
  diffBtn.setAttribute('aria-pressed', on?'true':'false');
}
function resetDiff(){ setDiff(false); }
diffBtn.setAttribute('aria-pressed','false');
diffBtn.onclick=()=>{
  if(!sealedData||!sealOriginal)return;
  if(diffOn){
    drawTo(sealStage,sealedData,'selada · idêntica');
    setDiff(false); toast('De volta à foto selada.');
    return;
  }
  const w=sealedData.width,h=sealedData.height,out=new ImageData(w,h);
  for(let i=0;i<out.data.length;i+=4){for(let k=0;k<3;k++){const dd=Math.abs(sealedData.data[i+k]-sealOriginal.data[i+k])*60;out.data[i+k]=Math.min(255,dd);}out.data[i+3]=255;}
  drawTo(sealStage,out,'assinatura revelada ×60');
  setDiff(true); toast('Esta é a marca invisível, amplificada 60×.');
};
document.getElementById('toTrace').onclick=()=>{
  if(!sealedData)return;
  loadTrace(new ImageData(new Uint8ClampedArray(sealedData.data),sealedData.width,sealedData.height),'da selagem');
  showTab('trace'); document.getElementById('demo').scrollIntoView({behavior:'smooth'});
};

/* ================= TRACE flow ================= */
let traceData=null;
const traceDrop=document.getElementById('traceDrop'),traceFile=document.getElementById('traceFile'),traceStage=document.getElementById('traceStage'),traceBtn=document.getElementById('traceBtn');
function loadTrace(imgData,tag){traceData=imgData;drawTo(traceStage,imgData,tag||'suspeita');traceBtn.disabled=false;document.getElementById('traceResult').classList.remove('show');}
traceDrop.onclick=()=>traceFile.click();
traceFile.onchange=async e=>{const f=e.target.files[0];if(!f)return;try{loadTrace(await fileToImageData(f));toast('Imagem carregada para análise.');}catch(err){toast(err.message);}};
;['dragover','dragleave','drop'].forEach(ev=>traceDrop.addEventListener(ev,e=>{e.preventDefault();traceDrop.classList.toggle('over',ev==='dragover');if(ev==='drop'&&e.dataTransfer.files[0]){traceFile.files=e.dataTransfer.files;traceFile.onchange({target:traceFile});}}));

traceBtn.onclick=()=>{
  if(!traceData)return;
  const res=extract(traceData);
  const box=document.getElementById('traceResult'),title=document.getElementById('rTitle'),body=document.getElementById('rBody'),conf=document.getElementById('rConf'),confLab=document.getElementById('rConfLab'),detail=document.getElementById('rDetail');
  box.classList.add('show');
  if(!res.ok){
    box.className='result show miss';
    title.textContent='Nenhuma assinatura Latente encontrada';
    body.textContent='Esta imagem não carrega um selo legível — ou nunca foi selada, ou foi recomprimida a ponto de destruí-lo (JPG pesado de rede social).';
    conf.style.width='0%'; confLab.textContent=''; detail.style.display='none';
    return;
  }
  let rec=null; try{rec=JSON.parse(res.payload);}catch(e){}
  box.className='result show hit';
  title.textContent='Assinatura recuperada ✓';
  const pc=Math.round(res.confidence*100);
  conf.style.width=pc+'%'; conf.style.background=pc>85?'var(--good)':'var(--warn)';
  confLab.textContent='confiança '+pc+'% · '+res.reps.toLocaleString('pt-BR')+' cópias lidas';
  if(rec){
    const known=ledgerFind(rec.t);
    body.textContent = known ? 'Confere com uma entrega no seu registro:' : 'Selo lido diretamente da imagem (sem correspondência no registro deste navegador):';
    detail.style.display='block';
    detail.innerHTML=`
      <div class="r"><span>entregue a</span><span>${esc(rec.c)}</span></div>
      <div class="r"><span>canal</span><span>${esc(rec.ch)}</span></div>
      <div class="r"><span>licença</span><span>${esc(rec.l)}</span></div>
      <div class="r"><span>data da entrega</span><span>${esc(rec.d)}</span></div>
      <div class="r"><span>trace id</span><span class="mono">${esc(rec.t)}</span></div>`;
  }else{
    body.textContent='Conteúdo bruto do selo: '+esc(res.payload);
    detail.style.display='none';
  }
  toast('Rastreio concluído.');
};
function esc(s){return String(s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));}
