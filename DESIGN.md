# Latente — Design

Fonte da verdade da **linguagem visual e de interface**. O que o produto é e para quem
está em `PRODUCT.md`. Este documento vale tanto para a landing quanto para a área logada
do MVP: o app não ganha um sistema novo, ele **estende este**.

Implementação: `src/style.css` (tokens no `:root`). Se um valor aqui divergir do CSS, o
CSS está certo e este documento está desatualizado — corrija-o.

_Última atualização: 2026-08-26_

---

## 1. O conceito

**Câmara escura.** A imagem latente existe antes de ser vista: o valor da Latente é
exatamente esse — algo verdadeiro está lá, invisível, até alguém revelar. Toda decisão
visual serve a essa metáfora.

Três consequências que separam a Latente de um SaaS genérico:

- **Prata-gelatina, não azul-tech.** A paleta é papel fotográfico e químico, não dashboard.
- **A revelação é o movimento.** Texto que nasce desfocado e ganha foco, varredura que
  desce sobre a foto, diferença ×60 que mostra o invisível. Movimento como prova, não
  como enfeite.
- **Tom de laboratório.** Rótulos em mono maiúsculo, medidas explícitas, numeração de
  seção (`// 00.03°`). A interface tem cara de instrumento que mede, não de folheto.

Um teste rápido para qualquer tela nova: **isso parece um instrumento de medição ou um
site de startup?** Se for o segundo, está errado.

## 2. Cor

Tokens no `:root`, com tema claro e escuro (`prefers-color-scheme` + `[data-theme]`
gravado em `latente_theme`). **Nunca escreva cor literal em componente** — só token. O
tema escuro não é uma inversão automática: é uma paleta própria, mais quente.

| Token | Claro | Escuro | Papel |
|---|---|---|---|
| `--bg` | `#EAE7E0` | `#14110D` | fundo da página |
| `--surface` | `#F6F4EF` | `#1E1914` | cartão, painel, campo elevado |
| `--surface-2` | `#EFECE4` | `#241E18` | faixa, hover, fundo secundário |
| `--ink` | `#191512` | `#ECE6DC` | texto principal |
| `--muted` | `#6C665E` | `#9C9488` | texto de apoio, rótulo |
| `--faint` | `#918A80` | `#7E766B` | numeração, texto terciário |
| `--accent` | `#B23A24` | `#E9694A` | **safelight** — ação, ênfase, o presente |
| `--accent-ink` | `#F6F4EF` | `#1A130F` | texto sobre o acento |
| `--silver` | `#7E838A` | `#828990` | detalhe frio, contraponto |
| `--line` / `--line-strong` | `#D9D4CA` / `#C6C0B4` | `#2E2820` / `#3B3428` | divisória / borda de componente |
| `--good` | `#3E7A55` | `#7FBF97` | verificado, autorizado, confiança |
| `--warn` | `#B87A1E` | `#E0AE5C` | ressalva, degradação, atenção |

**Disciplina do acento.** O oxblood é safelight: usado demais, vira alarme e perde o
efeito. Regra prática — **um acento por dobra**: a ação principal, ou a ênfase da
manchete, ou o número da prova. Não os três.

**Não existe token de erro vermelho.** Vermelho é a marca. Falha e atenção usam `--warn`;
"vazou" é uma conclusão do produto, não um erro do sistema, e usa `--warn` também.

### Cor dos três estados de verificação

Este mapeamento é fixo em toda superfície (demo, app, certificado):

| Estado | Cor | Componente |
|---|---|---|
| Autorizado | `--good` | `.result.hit` |
| Nunca vendido | `--warn` | `.result.miss` |
| Vazou do comprador Y | `--warn` + nome do comprador em `--ink` | `.result.miss` com detalhe |

O grau de confiança sempre acompanha o estado (`.conf`, barra de 7 px). Um estado sem
confiança declarada é uma afirmação sem lastro — não faça.

### Grão

`body::before` aplica ruído fractal fixo (`--grain`: `.035` claro, `.05` escuro,
`mix-blend-mode:multiply`). É o que impede a página de parecer digital demais. Vale para
o app também; não remova.

## 3. Tipografia

Três famílias, três papéis. Nunca introduza uma quarta.

| Família | Papel | Onde |
|---|---|---|
| **Fraunces** (400/500/600, serif ótica) | voz — manchete, número grande, título de cartão | `h1,h2,h3`, `.wordmark`, `.tier .nm`, `.result h4` |
| **Hanken Grotesk** (400–700) | corpo, 17 px / 1.6 | `body`, parágrafo, campo |
| **IBM Plex Mono** (400/500) | instrumento — rótulo, medida, ID, estado | `.eyebrow`, `.mk`, `.readout`, `.clock`, `.pill` |

**Regras que sustentam o tom:**

- Manchete: `letter-spacing` negativo (−.015em a −.035em), `line-height` 1.04–1.05,
  `text-wrap:balance`. Título grande é fluido com `clamp()`, nunca fixo.
- Rótulo mono: 10.5–13 px, `letter-spacing` .08em–.18em, `text-transform:uppercase`.
  Quanto menor a fonte, maior o tracking.
- Itálico de Fraunces é reservado à **ênfase da manchete**, em `--accent`. Não use itálico
  em corpo.
- Corpo com medida limitada: `max-width:60ch` em seção, `74ch` em resposta longa.
- Números que são prova (trace ID, hash, confiança, contagem) vão em **mono**, sempre.

## 4. Espaço, forma, elevação

- **Contêiner:** `.wrap` — 1120 px, `padding:0 24px`. A barra e o hero usam contêiner
  largo (1780 px, `padding:0 30px`) de propósito: eles são cinema, o resto é documento.
- **Ritmo vertical:** `section{padding:64px 0}`. Blocos internos sobem em passos de
  12 / 14 / 16 / 20 / 24 / 40 / 44 px. Não invente valores entre eles.
- **Raio:** 9–10 px em controle (botão, campo, `.iconbtn`), 12 px em painel interno,
  14–16 px em cartão/moldura, `999px` só nos botões do hero e em `.pill`.
- **Borda:** 1 px `--line` para divisória, `--line-strong` para borda de componente. O
  destaque de um cartão é `border-color:var(--accent)` + `box-shadow:0 0 0 1px`, não uma
  borda mais grossa.
- **Sombra:** só `var(--shadow)`. Uma sombra, um sistema. A única variante permitida é o
  brilho do botão primário no hover (sombra colorida pelo acento).

## 5. Componentes

Existem hoje e devem ser reusados antes de qualquer coisa nova:

| Componente | Classe | Nota |
|---|---|---|
| Botão | `.btn` + `.primary` / `.ghost` (+ `.sm`) | `:active` desce 1 px. Botão do hero é pílula em mono maiúsculo |
| Botão-ícone | `.iconbtn` | 38×38, quadrado arredondado |
| Campo | `.field` + `label` + `input` | rótulo mono maiúsculo 12.5 px; foco = `outline` 2 px no acento |
| Área de upload | `.drop` | tracejado 1.5 px; hover/`.over` levam a borda ao acento |
| Palco de imagem | `.stage` | fundo `#0d0b09` sempre, nos dois temas — é a mesa da câmara escura |
| Leitura de dados | `.readout` + `.r` | pares rótulo/valor em mono, uma linha por dado |
| Resultado | `.result` + `.hit` / `.miss` | título Fraunces + corpo + `.conf` + detalhe |
| Etiqueta de estado | `.pill` + `.ok` / `.bad` | mono 11 px, fundo `color-mix` a ~15% |
| Cartão de plano | `.tier` (+ `.feat`) | `.feat` ganha o rótulo "mais escolhido" via `::after` |
| Sanfona | `details` / `summary` | marcador `+` que gira 45° ao abrir |
| Aviso passageiro | `.toast` | centralizado embaixo, sobe 20 px ao aparecer |
| Sobrenome de seção | `.eyebrow[data-n]` | vira `// 00.03°` automaticamente |

**Ícones:** SVG inline, `stroke:currentColor`, `stroke-width` 2–2.6, pontas arredondadas.
**Todo SVG inline precisa de `width`/`height` e `flex:none` no CSS** — sem isso ele
assume o tamanho padrão e explode dentro do flex (foi exatamente o que aconteceu com o
`.tick` dos planos).

## 6. Movimento

Eases e durações são tokens; não escreva `cubic-bezier` solto.

| Token | Valor | Uso |
|---|---|---|
| `--e-rise` | `cubic-bezier(.55,.58,.34,1.04)` | entrada; passa de leve do alvo |
| `--e-quick` | `cubic-bezier(.68,0,.16,.97)` | micro-interação, troca de estado |
| `--e-pop` | `cubic-bezier(0,1.2,.56,1)` | overshoot de destaque, com parcimônia |
| `--t-rise` / `--t-quick` | `.95s` / `.5s` | entrada / micro-interação |

**Sistema de revelação** (`src/reveal.js` + `.motion [data-reveal]`): a peça entra com
`translateY(--rv-y)`, `scale(--rv-s)`, `blur(--rv-b)` e atraso `--rv-d`, tudo ajustável
inline por elemento. Duas variações de texto:

- `.split-word` — a palavra sobe de dentro de uma máscara.
- `.split-char` — a letra **nasce desfocada e ganha foco**. É a revelação fotográfica
  virando tipografia; guarde para os momentos que importam.

**Regras:**

- Movimento sempre carrega significado (revelar, varrer, medir). Nada gira só para girar.
- Duração de micro-interação: 120–350 ms. Entrada: até ~1 s. Acima disso, só o cinema do
  hero e o scrub dos 3 passos.
- **Nunca anime opacidade para "apagar" conteúdo secundário.** Na seção dos 3 passos, o
  passo corrente se marca por borda e fundo — o texto dos três continua legível o tempo
  todo. A mesma regra vale no app: estado ativo não escurece os inativos.
- `prefers-reduced-motion:reduce` desliga reveal, split, varredura e scrub — e a página
  precisa continuar **completa e legível** estática. O gate roda inline no `<head>`, antes
  da primeira pintura, para não piscar. `?motion=1|0|auto` força durante o desenvolvimento.

## 7. A área logada (como estender sem virar dashboard)

O app não pode virar sidebar cinza com tabela genérica. O que muda e o que não muda:

- **Continua:** os mesmos tokens, as três famílias, o grão, `--shadow`, o raio, os
  componentes do §5. `.readout` é a base natural do detalhe de uma entrega; `.result` é a
  base do resultado de verificação; `.stage` é onde qualquer imagem aparece.
- **Densidade sobe, escala desce.** Corpo continua 17 px, mas o ritmo vertical do app é
  ~metade da landing (`section` 64 px → blocos de 24–32 px). Manchete de tela: `clamp` até
  28–32 px, não 56.
- **Navegação:** a barra sticky do topo se mantém; a navegação do app entra como segunda
  linha ou coluna à esquerda, em mono maiúsculo 12.5 px com `letter-spacing:.12em`, como
  `nav.links` já faz.
- **Lista de entregas:** linhas com divisória `--line` (não zebra, não grade fechada).
  Trace ID em mono, comprador em `--ink`, canal/licença em `--muted`, estado em `.pill`.
- **Estado vazio:** herda o tom de `.stage .empty` — mono, `--faint`, uma frase que diz o
  próximo passo. Sem ilustração genérica.
- **Toda tela que fala com a rede diz o que está saindo do dispositivo** (ver `PRODUCT.md`
  §8). Isso é requisito de design, não texto legal: uma linha mono discreta perto da ação.
- **Rótulo de maturidade.** Recurso em beta ou em breve leva `.pill` explícita
  (`beta` em `--warn`, `em breve` em `--muted`). Nunca mostre um recurso pronto que não é.

## 8. Voz

Português do Brasil, minúsculas nos rótulos mono, sem hype.

- **Verbo antes de substantivo.** "Selar, entregar, rastrear" — não "Solução de
  rastreabilidade".
- **Diga o limite junto da promessa.** "Resiste a recorte e edição leve; degrada sob
  recompressão pesada." A ressalva no mesmo tamanho da promessa é a marca.
- **Sem palavra mágica.** Nada de "revolucionário", "IA", "inquebrável", "militar".
- **Nomeie o que a tela faz, não o que ela é.** Botão: "Revelar assinatura", não "Enviar".
- **Números concretos, com unidade.** "≤ 1 nível de cor por pixel", "1.842 repetições",
  "confiança 97%".
- **A honestidade tem corpo grande.** A seção `.creed` existe para isso e não deve ser
  encolhida com o tempo.

## 9. Acessibilidade

- Contraste mínimo 4.5:1 para corpo nos dois temas. Cuidado com `--faint` sobre
  `--surface-2` — só para texto decorativo ou ≥ 14 px em peso 500.
- Foco visível sempre: `outline` 2 px em `color-mix(--accent 55%)`, `outline-offset:1px`.
  Nunca `outline:none` sem substituto.
- Alvo de toque ≥ 40×40 (o `.iconbtn` de 38 px é o piso; no app, use 40+).
- Estado nunca só por cor: os três resultados de verificação levam **título em texto**,
  não apenas borda colorida.
- `aria-label` em todo botão só-ícone; abas da demo já usam `role="tab"`/`aria-selected` —
  mantenha o padrão no app.
- `lang="pt-BR"` no documento; hierarquia de `h1`–`h3` sem pular nível.

## 10. Nunca

- Cor literal em componente (só token).
- Uma quarta família tipográfica, ou peso fora de 400/500/600/700.
- Segunda sombra, segundo sistema de raio, gradiente decorativo.
- Azul de link padrão — `a{color:inherit}` e o destaque vem do acento ou do sublinhado.
- SVG inline sem tamanho no CSS.
- Animação sem versão de `prefers-reduced-motion`.
- Recurso do roadmap mostrado como se estivesse pronto.
