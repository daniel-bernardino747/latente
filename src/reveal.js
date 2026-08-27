/* ================= MOTION ================= */
(function(){
  /* mesma chave do resto do site: segue o sistema, mas ?motion= do usuario tem prioridade */
  const RM = !document.documentElement.classList.contains('scrub');
  const D0=.12, STEP=.045;              /* ritmo da headline */

  /* palavras sobem de dentro da mascara; <em data-develop> revela letra a letra */
  function split(h){
    const frag=document.createDocumentFragment(); let wi=0;
    [...h.childNodes].forEach(node=>{
      if(node.nodeType===3){
        node.textContent.split(/(\s+)/).forEach(t=>{
          if(!t) return;
          if(/^\s+$/.test(t)){ frag.appendChild(document.createTextNode(t)); return; }
          const w=document.createElement('span'); w.className='split-word';
          const i=document.createElement('i'); i.textContent=t;
          i.style.setProperty('--w-d',(D0+wi*STEP).toFixed(3)+'s');
          w.appendChild(i); frag.appendChild(w); wi++;
        });
      } else if(node.nodeType===1 && node.hasAttribute('data-develop')){
        const base=D0+wi*STEP+.18;      /* a palavra-chave chega por ultimo, e demora */
        const el=node.cloneNode(false);
        [...node.textContent].forEach((ch,ci)=>{
          const c=document.createElement('span'); c.className='split-char'; c.textContent=ch;
          c.style.setProperty('--c-d',(base+ci*.075).toFixed(3)+'s');
          el.appendChild(c);
        });
        frag.appendChild(el); wi++;
      } else frag.appendChild(node.cloneNode(true));
    });
    h.textContent=''; h.appendChild(frag); h.classList.add('split');
  }

  /* marca grupos com stagger sem sujar o HTML */
  function stagger(parentSel, childSel, step, vars){
    document.querySelectorAll(parentSel).forEach(par=>{
      [...par.querySelectorAll(childSel)].forEach((el,i)=>{
        if(el.hasAttribute('data-reveal')) return;
        el.setAttribute('data-reveal','');
        el.style.setProperty('--rv-d',(i*step).toFixed(3)+'s');
        for(const k in (vars||{})) el.style.setProperty(k,vars[k]);
      });
    });
  }
  stagger('.sec-head', ':scope > *',        .06, {'--rv-y':'22px'});
  stagger('.compare',  ':scope > .frame',   .10, {'--rv-y':'38px','--rv-s':'.98'});
  stagger('.tiers',    ':scope > .tier',    .09, {'--rv-y':'40px'});
  stagger('.faq',      ':scope > details',  .045,{'--rv-y':'18px'});
  stagger('#demo .wrap', ':scope > *:not(.sec-head)', 0, {'--rv-y':'34px','--rv-s':'.99'});

  document.querySelectorAll('[data-split]').forEach(split);

  const show=el=>el.classList.add('in');
  const OK='IntersectionObserver' in window;
  const io=OK ? new IntersectionObserver(es=>{
    es.forEach(e=>{ if(e.isIntersecting){ show(e.target); io.unobserve(e.target); } });
  },{threshold:.12, rootMargin:'0px 0px -6% 0px'}) : null;
  /* painel preso na tela: so revela quando o conteudo esta de fato no meio */
  const ioLate=OK ? new IntersectionObserver(es=>{
    es.forEach(e=>{ if(e.isIntersecting){ show(e.target); ioLate.unobserve(e.target); } });
  },{threshold:.55}) : null;

  const boot=()=>{
    document.querySelectorAll('[data-reveal],[data-split]').forEach(el=>{
      const late = el.hasAttribute('data-late');
      const acima = !late && el.getBoundingClientRect().top < innerHeight*.92;
      if(RM || !OK || acima) show(el);
      else (late ? ioLate : io).observe(el);
    });
    const hp=document.getElementById('heroPhoto'); if(hp) hp.classList.add('developed');
  };
  requestAnimationFrame(()=>requestAnimationFrame(boot));
})();
