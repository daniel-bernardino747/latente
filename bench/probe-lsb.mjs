// bench/probe-lsb.mjs — sondagem preliminar do motor LSB (2026-08-27)
//
// NAO e a bancada. E o script que produziu a secao 1 de docs/03-resultados.md.
// Roda uma imagem sintetica contra recorte, ruido e deslocamento de brilho.
// Existe para que aquele resultado seja reproduzivel:  node bench/probe-lsb.mjs
//
// A bancada de verdade (corpus real, JPEG, falso positivo) esta especificada em
// docs/01-bancada.md e depende da Fase 0 do docs/00-plano.md: extrair o motor
// para src/engine/ para que pagina e bancada importem O MESMO codigo.
// Enquanto isso nao existe, este arquivo carrega uma COPIA do motor -- e uma
// copia pode divergir do original sem avisar. E divida, nao solucao.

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

// ---- utilitarios de teste ----
function mkImage(w,h,seed=1){
  const d=new Uint8ClampedArray(w*h*4); let s=seed;
  const rnd=()=>((s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4;
    d[i]  =Math.min(255,60+x*0.12+rnd()*22);
    d[i+1]=Math.min(255,70+y*0.10+rnd()*22);
    d[i+2]=Math.min(255,90+((x+y)%97)*0.7+rnd()*22);
    d[i+3]=255;
  }
  return {data:d,width:w,height:h};
}
function crop(img,x0,y0,w,h){
  const out=new Uint8ClampedArray(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const s=((y0+y)*img.width+(x0+x))*4, t=(y*w+x)*4;
    out[t]=img.data[s];out[t+1]=img.data[s+1];out[t+2]=img.data[s+2];out[t+3]=img.data[s+3];
  }
  return {data:out,width:w,height:h};
}

const REC = JSON.stringify({t:'A1F3',c:'Maria Silva',ch:'galeria de prévia',l:'prévia · antes do pagamento',d:'27/08/2026'});
const W=1400,H=933;

const base=mkImage(W,H);
const sealed={data:new Uint8ClampedArray(base.data),width:W,height:H};
const reps=embed(sealed,REC);
console.log('imagem  :', W+'x'+H, '· repeticoes do bloco:', reps);

function noise(img,frac,amp,seed=7){
  const out=new Uint8ClampedArray(img.data); let sd=seed;
  const rnd=()=>((sd=(sd*1103515245+12345)&0x7fffffff)/0x7fffffff);
  for(let i=0;i<out.length;i++){ if((i&3)===3) continue;
    if(rnd()<frac) out[i]=Math.max(0,Math.min(255,out[i]+(rnd()<0.5?-amp:amp))); }
  return {data:out,width:img.width,height:img.height};
}
function shift(img,dv){
  const out=new Uint8ClampedArray(img.data);
  for(let i=0;i<out.length;i++){ if((i&3)===3) continue; out[i]=Math.max(0,Math.min(255,out[i]+dv)); }
  return {data:out,width:img.width,height:img.height};
}
const casos=[
  ['A0  sem ataque (controle)',            ()=>sealed],
  ['A3a corte de 10 linhas no topo',       ()=>crop(sealed,0,10,W,H-10)],
  ['A3b corte de 1 coluna na esquerda',    ()=>crop(sealed,1,0,W-1,H)],
  ['A3c crop central 90%',                 ()=>crop(sealed,70,47,Math.round(W*0.9),Math.round(H*0.9))],
  ['A3d crop central 50%',                 ()=>crop(sealed,350,233,Math.round(W*0.5),Math.round(H*0.5))],
  ['A3e crop 1:1 de Instagram (quadrado)', ()=>crop(sealed,233,0,H,H)],
  ['A9a ruido +-1 em 5% dos pixels',        ()=>noise(sealed,0.05,1)],
  ['A9b ruido +-1 em 30% dos pixels',       ()=>noise(sealed,0.30,1)],
  ['A9c ruido +-2 em 50% dos pixels',       ()=>noise(sealed,0.50,2)],
  ['A9d brilho +1 nivel (slider minimo)',   ()=>shift(sealed,1)],
  ['A9e brilho +4 niveis',                  ()=>shift(sealed,4)],
];

const pad=(s,n)=>String(s).padEnd(n);
console.log('');
console.log(pad('ataque',40)+pad('extraiu?',10)+pad('conf',9)+'payload');
console.log('-'.repeat(92));
for(const [nome,fn] of casos){
  const img=fn();
  const r=extract(img);
  const pay = r.ok ? (r.payload.slice(0,26)+(r.payload.length>26?'…':'')) : '—';
  console.log(pad(nome,40)+pad(r.ok?'SIM':'NAO',10)
    +pad(r.ok?(r.confidence*100).toFixed(1)+'%':'—',9)+pay);
}
