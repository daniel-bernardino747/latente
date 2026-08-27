/* ============ OS TRES PASSOS: uma foto atravessando os tres quadros ============
   Toca sozinha quando a secao entra na tela, segura no rastrear e recomeca.
   O JS so escreve --p (0..1) no trilho e o transform da foto; todo o resto sao
   @keyframes de 1s pausados, "buscados" pelo --p.                              */
(function(){
  if(!document.documentElement.classList.contains('scrub')) return;

  const rail  = document.getElementById('stepsRail');
  const trav  = document.getElementById('stpTrav');
  const money = document.getElementById('stpMoney');
  const grid  = rail && rail.querySelector('.steps-grid');
  const ghosts= rail ? [...rail.querySelectorAll('.gh')] : [];
  const stages= rail ? [1,2,3].map(i=>rail.querySelector('.stp[data-i="'+i+'"] .stg')) : [];
  if(!rail||!trav||!grid||stages.length!==3||stages.some(s=>!s)) return;

  /* ---- ritmo, em segundos reais. `ate` e o ponto da linha do tempo (--p)
         onde o trecho termina; `s` e quanto tempo ele leva. Mexa a vontade. ---- */
  const SEG = [
    { ate:.30, s:3.0 },   /* 01 selar: flutua, rodopia, cadeado, carimbo */
    { ate:.42, s:0.7 },   /* voa 01 -> 02 */
    { ate:.50, s:2.0 },   /* a pausa depois do pouso */
    { ate:.65, s:2.0 },   /* cifroes caindo + contador */
    { ate:.76, s:0.7 },   /* voa 02 -> 03 */
    { ate:1.0, s:2.4 },   /* 03 rastrear: encolhe, radar, check */
  ];
  const SEGURA = 5.0;     /* quanto fica parado no rastrear antes de recomecar */
  const APAGA  = 0.34;    /* fade curto no recomeco, pra nao cortar seco */

  const CICLO = SEG.reduce((a,g)=>a+g.s, 0);

  /* tempo (s) -> ponto da linha do tempo (0..1) */
  function pNoTempo(t){
    let acc=0, de=0;
    for(const g of SEG){
      if(t < acc+g.s) return de + (g.ate-de)*((t-acc)/g.s);
      acc+=g.s; de=g.ate;
    }
    return 1;
  }

  const cl =(v,a,b)=>v<a?a:(v>b?b:v);
  const sg =(p,a,b)=>cl((p-a)/(b-a),0,1);
  const io3=t=>t<.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2;   /* sai e chega macio */
  const o3 =t=>1-Math.pow(1-t,3);

  /* marcos: voo 1 (inicio,fim) e voo 2 (inicio,fim) */
  const F=[.30,.42,.65,.76];
  let A=[{x:0,y:0},{x:0,y:0},{x:0,y:0}];

  function medir(){
    const r=rail.getBoundingClientRect();
    A=stages.map(s=>{
      const b=s.getBoundingClientRect();
      return {x:b.left-r.left+b.width/2, y:b.top-r.top+b.height/2};
    });
  }

  const ARCO=38;
  /* Um voo de A ate B, com o arco SEMPRE perpendicular a direcao do trajeto:
     lado a lado (desktop) ele sobe; empilhado (mobile) ele desvia pro lado.
     A deformacao acompanha o eixo dominante, entao a foto estica na direcao
     em que esta viajando, e nao sempre na horizontal. */
  function voo(a,b,t){
    const e=io3(t), v=Math.sin(Math.PI*t);
    const dx=b.x-a.x, dy=b.y-a.y, len=Math.hypot(dx,dy)||1;
    const nx=dy/len, ny=-dx/len;                   /* normal a esquerda do trajeto */
    const horiz=Math.abs(dx)>=Math.abs(dy);
    return {
      x:a.x+dx*e+nx*ARCO*v,
      y:a.y+dy*e+ny*ARCO*v,
      s:1,
      sx:horiz ? 1+.08*v : 1-.07*v,
      sy:horiz ? 1-.07*v : 1+.08*v,
      v
    };
  }

  /* posicao, escala e deformacao da foto em qualquer ponto da linha do tempo */
  function pose(p){
    if(p<=F[0])                                    /* parada, selando */
      return {x:A[0].x, y:A[0].y, s:1, sx:1, sy:1, v:0};
    if(p<F[1])                                     /* voa 01 -> 02 */
      return voo(A[0],A[1],(p-F[0])/(F[1]-F[0]));
    if(p<F[2])                                     /* pousa, quica, e a pausa */
      return {x:A[1].x, y:A[1].y, s:1+.06*(1-o3(sg(p,F[1],F[1]+.035))), sx:1, sy:1, v:0};
    if(p<F[3])                                     /* voa 02 -> 03 */
      return voo(A[1],A[2],(p-F[2])/(F[3]-F[2]));
    return {                                       /* encolhe ate virar ponto */
      x:A[2].x, y:A[2].y, s:1-.94*io3(sg(p,.78,.88)), sx:1, sy:1, v:0
    };
  }

  const put=(el,q)=>{
    el.style.transform='translate('+q.x.toFixed(1)+'px,'+q.y.toFixed(1)+'px) scale('
      +(q.s*q.sx).toFixed(4)+','+(q.s*q.sy).toFixed(4)+')';
  };

  let ultimo=-1;
  function desenhar(p){
    if(Math.abs(p-ultimo)<.0004) return;
    ultimo=p;

    rail.style.setProperty('--p',p.toFixed(5));

    const q=pose(p);
    put(trav,q);
    ghosts.forEach((g,i)=>{                        /* rastro: mesma pose, atrasada */
      put(g,pose(cl(p-(i+1)*.015,0,1)));
      g.style.opacity=(q.v*(i===0?.24:.12)).toFixed(3);
    });

    const act = p<F[0] ? '1' : (p<F[2] ? '2' : '3');
    if(rail.dataset.act!==act) rail.dataset.act=act;

    if(money) money.textContent='R$ '+Math.round(2480*o3(sg(p,.50,.66))).toLocaleString('pt-BR');
  }

  /* ---- o relogio: toca -> segura -> apaga -> recomeca ---- */
  let rodando=false, fase='toca', t0=0, marca=0, raf=0;

  function quadro(agora){
    if(!rodando) return;
    const t=(agora-t0)/1000;

    if(fase==='toca'){
      if(t>=CICLO){ desenhar(1); fase='segura'; marca=agora; }
      else desenhar(pNoTempo(t));
    }
    else if(fase==='segura'){
      if(agora-marca >= SEGURA*1000){ rail.classList.add('recomecando'); fase='apaga'; marca=agora; }
    }
    else if(fase==='apaga'){
      if(agora-marca >= APAGA*1000){
        desenhar(0);
        rail.classList.remove('recomecando');   /* volta aparecendo ja no ato 01 */
        t0=agora; fase='toca';
      }
    }
    raf=requestAnimationFrame(quadro);
  }

  function tocar(){
    if(rodando) return;
    medir();
    rodando=true; fase='toca'; ultimo=-1;
    rail.classList.add('live');
    rail.classList.remove('recomecando');
    desenhar(0);
    t0=performance.now();
    raf=requestAnimationFrame(quadro);
  }

  function parar(){
    if(!rodando) return;
    rodando=false; cancelAnimationFrame(raf);
    rail.classList.remove('live','recomecando');
    ultimo=-1; desenhar(0);      /* volta ao inicio: reentrar reconta a historia */
  }

  /* so roda enquanto a secao esta de fato na tela */
  if('IntersectionObserver' in window){
    new IntersectionObserver(es=>{
      es.forEach(e=> e.isIntersecting ? tocar() : parar());
    },{threshold:.35}).observe(grid);
  }else tocar();

  const remedir=()=>{ medir(); ultimo=-1; };
  addEventListener('resize',remedir);
  addEventListener('load',remedir);
  /* a grade muda de altura quando a fonte chega e empurra os palcos */
  if('ResizeObserver' in window) new ResizeObserver(remedir).observe(grid);
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(remedir);
})();
