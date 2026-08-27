/* ================= THEME ================= */
(function(){
  const root=document.documentElement, btn=document.getElementById('theme');
  let saved=null; try{saved=localStorage.getItem('latente_theme')}catch(e){}
  if(saved) root.setAttribute('data-theme',saved);
  btn.addEventListener('click',()=>{
    const cur=root.getAttribute('data-theme');
    const sysDark=matchMedia('(prefers-color-scheme: dark)').matches;
    const next=(cur? cur==='dark':sysDark) ? 'light':'dark';
    root.setAttribute('data-theme',next);
    try{localStorage.setItem('latente_theme',next)}catch(e){}
  });
})();
