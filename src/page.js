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
function drawVisibleWatermark(canvas){
  const ctx=canvas.getContext('2d'), w=canvas.width, h=canvas.height;
  ctx.save(); ctx.globalAlpha=.5; ctx.translate(w/2,h/2); ctx.rotate(-Math.PI/7);
  ctx.font='bold 46px "Hanken Grotesk", sans-serif'; ctx.fillStyle='#fff'; ctx.textAlign='center';
  for(let y=-h;y<h;y+=90){for(let x=-w;x<w;x+=280){ctx.fillText('© AMOSTRA', x, y);}}
  ctx.restore();
}
(function(){const a=document.getElementById('painA'),b=document.getElementById('painB');paintPhoto(a,13);paintPhoto(b,13);drawVisibleWatermark(a);})();

/* Hero: foto realista (golden hour) desenhada em canvas */
function paintReal(canvas){
  const ctx=canvas.getContext('2d'), w=canvas.width, h=canvas.height; let s=20250825;
  const rnd=()=>{s=(s*1103515245+12345)&0x7fffffff; return s/0x7fffffff;};
  const sky=ctx.createLinearGradient(0,0,0,h*0.82);
  sky.addColorStop(0,'#182838'); sky.addColorStop(.42,'#41465b'); sky.addColorStop(.72,'#b3684c'); sky.addColorStop(1,'#e9a765');
  ctx.fillStyle=sky; ctx.fillRect(0,0,w,h);
  const sx=w*.66, sy=h*.5, sun=ctx.createRadialGradient(sx,sy,10,sx,sy,w*.42);
  sun.addColorStop(0,'rgba(255,241,208,.95)'); sun.addColorStop(.25,'rgba(255,214,150,.5)'); sun.addColorStop(1,'rgba(255,214,150,0)');
  ctx.fillStyle=sun; ctx.fillRect(0,0,w,h);
  for(let i=0;i<8;i++){const cx=rnd()*w, cy=h*(.1+rnd()*.3), cw=w*(.16+rnd()*.28);
    const cg=ctx.createRadialGradient(cx,cy,0,cx,cy,cw); cg.addColorStop(0,`rgba(255,226,196,${.05+rnd()*.06})`); cg.addColorStop(1,'rgba(255,226,196,0)');
    ctx.save(); ctx.translate(cx,cy); ctx.scale(1,.16); ctx.fillStyle=cg; ctx.beginPath(); ctx.arc(0,0,cw,0,7); ctx.fill(); ctx.restore();}
  const ridge=(baseY,amp,col,rough)=>{const ph=rnd()*10; ctx.beginPath(); ctx.moveTo(0,h); ctx.lineTo(0,baseY);
    for(let x=0;x<=w;x+=8){const y=baseY+Math.sin(x*rough+ph)*amp+Math.sin(x*rough*2.7)*amp*.35+(rnd()-.5)*amp*.12; ctx.lineTo(x,y);}
    ctx.lineTo(w,h); ctx.closePath(); ctx.fillStyle=col; ctx.fill();};
  ridge(h*.60,26,'rgba(120,105,120,.55)',.006); ridge(h*.66,30,'rgba(86,74,92,.7)',.008);
  ridge(h*.72,34,'rgba(54,46,60,.82)',.010); ridge(h*.80,40,'rgba(30,26,34,.92)',.013); ridge(h*.90,30,'rgba(15,13,19,1)',.017);
  const im=ctx.getImageData(0,0,w,h), d=im.data; for(let i=0;i<d.length;i+=4){const n=(rnd()-.5)*16; d[i]+=n; d[i+1]+=n; d[i+2]+=n;} ctx.putImageData(im,0,0);
  const vg=ctx.createRadialGradient(w*.56,h*.5,h*.34,w*.56,h*.5,w*.95); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,.3)');
  ctx.fillStyle=vg; ctx.fillRect(0,0,w,h);
}
(function(){
  const bg=document.getElementById('heroBg'); if(bg) paintReal(bg);
  const hp=document.getElementById('heroPhoto'), hd=hp&&hp.querySelector('.hoverdots');
  if(hp&&hd){ hp.addEventListener('mousemove',e=>{ const r=hd.getBoundingClientRect();
    hd.style.setProperty('--mx', ((e.clientX-r.left)/r.width*100)+'%');
    hd.style.setProperty('--my', ((e.clientY-r.top)/r.height*100)+'%'); }); }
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
  toast('Imagem selada como '+sealedId);
};

document.getElementById('diffBtn').onclick=()=>{
  if(!sealedData||!sealOriginal)return;
  const w=sealedData.width,h=sealedData.height,out=new ImageData(w,h);
  for(let i=0;i<out.data.length;i+=4){for(let k=0;k<3;k++){const dd=Math.abs(sealedData.data[i+k]-sealOriginal.data[i+k])*60;out.data[i+k]=Math.min(255,dd);}out.data[i+3]=255;}
  drawTo(sealStage,out,'assinatura revelada ×60');
  toast('Esta é a marca invisível, amplificada 60×.');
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
