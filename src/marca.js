/* ================= A MARCA ================= */
/* A matriz 3x3 do logotipo, com a onda verde varrendo a diagonal.
   Fonte unica: todo [data-marca] do HTML recebe este mesmo SVG.

   Os pixels usam currentColor e var(--accent) -- nunca branco fixo --
   entao a marca acompanha o tema claro e o escuro. A onda usa var(--good),
   que ja existe nos dois (#3E7A55 claro, #7FBF97 escuro). */

const P = 29.7143;   /* passo da grade (lado + respiro) */
const L = 18.5714;   /* lado do pixel */

/* [coluna, linha, cor, opacidade] -- a celula [0,2] e vazia de proposito:
   o canto inferior esquerdo e o respiro do logotipo, nao um esquecimento. */
const PIXELS = [
  [0, 0, 'cc', .7], [1, 0, 'cc', .4], [2, 0, 'ac', .2],
  [0, 1, 'ac',  1], [1, 1, 'ac', .7], [2, 1, 'cc', .4],
                    [1, 2, 'cc',  1], [2, 2, 'cc', .7],
];

const rect = (c, l, extra) =>
  `<rect x="${(c * P).toFixed(4)}" y="${(l * P).toFixed(4)}" ` +
  `width="${L}" height="${L}" ${extra}/>`;

/* d = linha + coluna: a antidiagonal. d=2 e o canto superior esquerdo,
   d=6 o inferior direito. O atraso de cada pixel sai daqui. */
const SVG =
  `<svg viewBox="0 0 78 78" fill="none" aria-hidden="true" focusable="false">` +
  `<g class="pix">` +
  PIXELS.map(([c, l, cor, op]) => rect(c, l,
    `style="fill:${cor === 'ac' ? 'var(--accent)' : 'currentColor'}" fill-opacity="${op}"`
  )).join('') +
  `</g><g class="onda">` +
  PIXELS.map(([c, l]) => rect(c, l, `style="--d:${c + l + 2}"`)).join('') +
  `</g></svg>`;

/* Reinicia a animacao mesmo se ela ainda estiver rodando. */
function tocar(el) {
  /* mesma chave do resto do site: sem .scrub, o usuario pediu quieto */
  if (!document.documentElement.classList.contains('scrub')) return;
  el.classList.remove('tocando');
  void el.offsetWidth;
  el.classList.add('tocando');
}

const marcas = document.querySelectorAll('[data-marca]');

marcas.forEach(el => {
  el.classList.add('marca');
  el.innerHTML = SVG;
  /* o alvo do hover e o bloco inteiro: 22px de marca e mira pequena demais */
  (el.closest('.brand') || el).addEventListener('pointerenter', () => tocar(el));
});

/* toca a cada vez que a marca entra em cena -- no header isso e o load,
   no rodape e quando o leitor finalmente chega la embaixo */
if (marcas.length) {
  const io = new IntersectionObserver(
    es => es.forEach(e => { if (e.isIntersecting) tocar(e.target); }),
    { threshold: .6 }
  );
  marcas.forEach(el => io.observe(el));
}
