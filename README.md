# Latente

> **Projeto pausado em 2026-08-28.** A landing (`index.html`) virou peça de portfólio e
> apresenta a Latente como produto acabado. Ela **não** reflete o estado real do código —
> planos, preços e metade dos recursos são ficcionais. O estado honesto está em
> [`ESTADO.md`](ESTADO.md), com a tabela de divergência item por item.

**Marca d'água forense invisível para fotógrafos.** Sela cada entrega de foto com uma
assinatura única embutida nos pixels: a imagem sai visualmente idêntica, e se reaparecer
onde não devia, ela mesma responde de qual entrega saiu.

Landing + demo funcional (Selar / Rastrear) na mesma página. Vanilla JS sobre Vite, sem
framework, sem backend. **A demo é real** — o motor de esteganografia roda de verdade no seu
navegador, e você pode conferir o resultado com qualquer ferramenta forense de fora.

---

## Como o selo funciona

**Formato do bloco** — 256 bytes:

```
[0]   0x4C 'L'      magic
[1]   0x54 'T'      magic
[2]   versão (1 B)
[3-4] tamanho do payload (2 B, big-endian)
[5..] payload JSON  {t:traceID, c:cliente, ch:canal, l:etapa, d:data}
      padding até 256 B
```

**Embed** — os 2048 bits do bloco são escritos no bit menos significativo dos canais R/G/B
(alpha é pulado), e o bloco se repete por toda a imagem em ordem raster. Uma foto de
1400×933 comporta **1913 cópias**. Cada pixel muda no máximo **1 nível em 1 canal** — abaixo
do limiar de percepção e menor que o ruído do sensor. A página traz um visualizador que
amplia a diferença em 60× para você ver o que foi escrito.

**Extract** — lê todos os LSBs, agrupa por posição (`k % 2048`), e faz **voto de maioria bit
a bit** sobre as 1913 cópias. Valida o magic, parseia o payload, e devolve uma **% de
confiança** = concordância média entre as cópias. Round-trip perfeito; sobrevive à perda de
~45% dos dados.

**Registro** — as entregas ficam em `localStorage` (`latente_ledger`). O rastreio cruza o
trace ID extraído com esse registro. Nenhum pixel sai do dispositivo.

Código em `src/page.js`. Cópia isolada e executável fora do navegador em `bench/probe-lsb.mjs`.

## O que foi medido

Sondagem de 2026-08-27, uma imagem sintética 1400×933. Reproduzir: `node bench/probe-lsb.mjs`

| Ataque | Extraiu? | Confiança |
|---|---|---|
| controle, sem ataque | ✅ | 100% |
| corta 10 linhas do topo | ❌ | — |
| corta **1 coluna** da esquerda | ❌ | — |
| crop central 90% | ❌ | — |
| crop central 50% | ❌ | — |
| crop 1:1 (quadrado de Instagram) | ❌ | — |
| ruído ±1 em 5% dos pixels | ✅ | 94,4% |
| ruído ±1 em 30% dos pixels | ✅ | 69,0% |
| ruído ±2 em 50% dos pixels | ✅ | 100% |
| **brilho +1 nível** | ❌ | — |
| brilho +4 níveis | ✅ | 100% |

**Nunca medido:** JPEG, reamostragem, print de tela, round-trip de WhatsApp/Instagram,
removedor por IA, taxa de falso positivo.

## Limites conhecidos (a parte interessante)

**Recorte não degrada — zera.** `extract()` mapeia bit ← `k % 2048` em ordem raster e não faz
busca de offset nenhuma. Qualquer recorte que mude a largura ou o deslocamento dessincroniza
a fase e o bloco inteiro vira ruído. Tirar uma coluna já mata.

**"Edição leve" passa ou falha por paridade, não por magnitude.** Brilho +4 sobrevive intacto;
brilho **+1** mata. Deslocamento par preserva o LSB, ímpar inverte todos os bits. O selo
aguenta a edição grande e morre na pequena — e qual das duas acontece é sorte. Isso não é
robustez, é uma moeda.

**O voto de maioria é a parte boa.** 1913 repetições absorvem ruído pesado sem perder o
payload. A redundância está certa; o que falta é **invariância** e **sincronismo** — e é
exatamente por isso que o motor v2 mora no domínio de frequência (DCT por ladrilhos), não nos
pixels. Especificação em [`docs/02-motor-v2.md`](docs/02-motor-v2.md).

**O payload de hoje vaza a cliente.** `src/page.js:358` embute `JSON.stringify(rec)` — o nome
da destinatária em texto claro dentro da foto. Uma prévia que vaza vaza junto quem a recebeu,
pela ferramenta que deveria protegê-la. Corrigido em tese pela decisão D1 (payload reduzido a
**96 bits opacos**: 4 de versão + 80 de `seal_id` aleatório + 12 de CRC), **não implementado**.

**`newId()` dá 16 bits.** `'A'` + 4 hex = 65.536 valores. Numa galeria de 500 prévias a chance
de colisão é **~85%**.

## Rodar

```bash
npm install
npm run dev      # dev server com HMR
npm run build    # gera dist/
npm run preview  # serve o dist/
node bench/probe-lsb.mjs   # roda a sondagem do motor, fora do navegador
```

O `dist/` sai com caminhos relativos, então abre por `file://` também.

## Estrutura

```
index.html        markup + o gate de movimento (inline, roda antes da 1a pintura)
src/style.css     todo o CSS
src/main.js       entrada: importa o CSS e os modulos, nesta ordem
src/theme.js      alternador claro/escuro
src/reveal.js     split de texto + reveals por IntersectionObserver
src/page.js       hero, relogio, barra, showreel, motor de marca d'agua, console da demo
src/steps.js      os 3 passos (selar/entregar/rastrear) com scrub de scroll
src/marca.js      logotipo animado
bench/            sondagem do motor fora do navegador (carrega uma COPIA — divida conhecida)
public/demo.html  video-case, standalone, servido como esta
```

## Movimento

A seção dos 3 passos segue `prefers-reduced-motion` do sistema. Se o seu Windows está com
**Efeitos de animação** desligado, ela renderiza estática de propósito. Para forçar durante o
desenvolvimento, abra com `?motion=1` — fica gravado no `localStorage`. `?motion=0` força
desligado, `?motion=auto` volta a seguir o sistema.

## Documentos

| Arquivo | O que responde |
|---|---|
| [`ESTADO.md`](ESTADO.md) | **o que está congelado, o que é ficção na landing, e onde retomar** |
| [`PRODUCT.md`](PRODUCT.md) | o quê e o porquê: problema, ICP, modelo de verificação, escopo do MVP, roadmap |
| [`PLANOS.md`](PLANOS.md) | os três planos e o status real de cada item |
| [`DESIGN.md`](DESIGN.md) | linguagem visual e de interface: tokens, tipografia, componentes, movimento, voz |
| [`HANDOFF.md`](HANDOFF.md) | continuidade técnica e histórico |
| [`docs/`](docs/README.md) | engenharia do motor: plano, bancada, spec do v2, resultados, decisões fechadas |
| `pesquisa/` | mercado: reposicionamento do ICP, roteiro de entrevista, concorrência, certificado |

**A regra que atravessa os `docs/`:** número que não está em
[`docs/03-resultados.md`](docs/03-resultados.md) não existe, e os limiares de aceitação foram
**pré-registrados em 2026-08-27**, antes de qualquer medição. Sem pré-registro, todo teste de
robustez vira a busca do parâmetro que faz o produto parecer bom.

## Nicho

Autoria e rastreabilidade de uso autorizado — casamento/retrato, banco de imagens,
fotojornalismo, agência. Nasceu do estudo em `../stego-chat`.

Não é DRM: a Latente não impede a cópia, ela **atribui** a cópia. E não é ferramenta de
mensagem secreta — grava identificador, nunca código executável.
