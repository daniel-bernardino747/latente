# 03 — Resultados da bancada

_Onde os números vivem. Gerado por `bench/report.mjs` a partir de `bench/out/resultados.csv`,
exceto os round-trips manuais da §3._

**Regra:** todo número citado na landing, no `PLANOS.md` ou numa conversa de venda tem que
estar nesta página, com data e com o motor que o produziu. Número que não está aqui não
existe. Limiares em [`01-bancada.md`](01-bancada.md) §5.2, **pré-registrados em 2026-08-27** —
não se mexe neles depois de ver o resultado.

---

## 0. Estado

| | |
|---|---|
| Última rodada completa | **— (bancada ainda não construída)** |
| Motores medidos | `lsb` (parcial, sintético — §1) |
| Corpus | — |

---

## 1. Rodada preliminar — 2026-08-27 · motor `lsb`

⚠️ **Não é a bancada.** É uma sondagem que rodou o motor copiado verbatim de
`src/page.js:293-321` contra ataques sintéticos, numa **única imagem sintética** de 1400×933
(1913 repetições do bloco). Serve para o que já decidiu (§1.2) e para nada além disso.

Reproduzir: `node bench/probe-lsb.mjs`

Vale porque um resultado 0% não precisa de corpus para ser conclusivo — **nenhuma foto vai
salvar um mecanismo que quebra com uma coluna a menos.** Já um resultado positivo aqui não
prova nada, porque uma imagem não é amostra (`01-bancada.md` §2.2).

| Ataque | Extraiu? | Confiança |
|---|---|---|
| A0 — controle | ✅ | 100% |
| A3a — corta 10 linhas do topo | ❌ | — |
| A3b — corta **1 coluna** da esquerda | ❌ | — |
| A3c — crop central 90% | ❌ | — |
| A3d — crop central 50% | ❌ | — |
| A3e — crop 1:1 (Instagram) | ❌ | — |
| A9a — ruído ±1 em 5% | ✅ | 94,4% |
| A9b — ruído ±1 em 30% | ✅ | 69,0% |
| A9c — ruído ±2 em 50% | ✅ | 100% |
| A9d — **brilho +1 nível** | ❌ | — |
| A9e — brilho +4 níveis | ✅ | 100% |

**Não medido:** JPEG, reamostragem, print, WhatsApp, Instagram, removedor por IA, falso
positivo. Nada disso pode ser afirmado em lugar nenhum até a §2 existir.

### 1.1 Leitura

- **Recorte: 0%, não "degrada".** `extract()` mapeia bit ← `k % 2048` em ordem raster e não
  busca deslocamento. Qualquer mudança de largura ou de offset embaralha todas as cópias.
- **Paridade, não magnitude.** ±2 em metade dos pixels: 100%. +1 em todos: 0%. Deslocamento
  par preserva o LSB, ímpar inverte todos. O selo aguenta o dano grande e morre no pequeno.
- **O voto de maioria é a parte que funciona.** A9b leu certo com 69% de consenso. A
  redundância está certa; falta invariância e sincronismo.

### 1.2 O que isto já obrigou

A landing alegava resistência a recorte em `index.html:296`, `:383` e `:398`. A alegação é
**falsa contra o código que está no ar**, e o `PRODUCT.md` §6 já registrava o contrário
("a extração assume alinhamento de fase"). Ação em `00-plano.md` §2.

> **Status da correção:** ⬜ pendente — decisão do dono do produto entre tirar a alegação
> (minutos) ou implementar a busca de fase antes (Fase 1). Enquanto pendente, **a página no ar
> promete o que o código não faz.**

---

## 2. Rodada completa — _(vazio)_

Preencher depois da Fase 0. Formato: mediana sobre o corpus, com **pior caso entre
parênteses** — nunca média (`01-bancada.md` §7.3).

### 2.1 Detecção por ataque

| Ataque | Parâmetro | `lsb` | `lsb-v1.5` | `dct` (v2.0) | Limiar | Passou? |
|---|---|---|---|---|---|---|
| A0 controle | — | — | — | — | 100% | — |
| A1 JPEG | q95 | — | — | — | — | — |
| A1 JPEG | q85 | — | — | — | — | — |
| A1 JPEG | **q75** | — | — | — | **≥95%** | — |
| A1 JPEG | q60 | — | — | — | ≥85% | — |
| A1 JPEG | q40 | — | — | — | — | — |
| A2 resize | 75% | — | — | — | — | — |
| A2 resize | **50%** | — | — | — | **≥90%** | — |
| A2 resize | 25% | — | — | — | — | — |
| A3 crop | 90% | — | — | — | — | — |
| A3 crop | **50%** | — | — | — | **≥90%** | — |
| A3 crop | 1:1 | — | — | — | — | — |
| A4 print | +PNG | — | — | — | ≥70% | — |
| A4 print | +JPEG q80 | — | — | — | — | — |
| A5 brilho | **±1** | — | — | — | **≥90%** | — |
| A5 gama | 0,95 / 1,05 | — | — | — | — | — |
| A6 rotação | 0,5° | — | — | — | — | — |
| A7a removedor (região, isolado) | — | — | — | — | — | — |
| A7b removedor (região, ponta a ponta) | — | — | — | — | — | — |
| A7 removedor (imagem inteira) | — | — | — | — | — | — |
| A8 upscale IA | 2× | — | — | — | — | — |
| **A10 crop 50% → JPEG q75** | — | — | — | — | **≥80%** | — |

### 2.2 Falso positivo — _o número que decide se isto é forense_

| Motor | Amostra | Detecções | Taxa | Limiar | Passou? |
|---|---|---|---|---|---|
| `lsb` | 200 nunca seladas | — | — | 0/200 | — |
| `lsb-v1.5` | 200 | — | — | 0/200 | — |
| `dct` | 10.000 sintéticas | — | — | <1/10.000 | — |
| `dct` cruzado (chave A × chave B) | 1.000 | — | — | 0 | — |

### 2.3 Invisibilidade

| Motor | PSNR (mediana) | SSIM (mediana / pior) | A/B cego | Limiar SSIM | Passou? |
|---|---|---|---|---|---|
| `lsb` | — | — | — | ≥0,995 | — |
| `dct` | — | — | — | ≥0,99 · A/B ≤60% | — |

Pior caso registrado na classe **vestido branco em sol aberto** — é a foto que decide o `δ`
(`02-motor-v2.md` §3.6).

### 2.4 Desempenho

| Motor | Selar (desktop) | Selar (celular médio) | Ler | Limiar |
|---|---|---|---|---|
| `lsb` | — | — | — | — |
| `dct` | — | — | — | <5 s |

---

## 3. Round-trips manuais

Não automatizável. Cada linha carrega **a data**, porque as plataformas mudam compressão sem
avisar e um número destes tem prazo de validade (`01-bancada.md` §4).

| Data | Plataforma | Modo | Entrada | Motor | Detecção (n=10) |
|---|---|---|---|---|---|
| — | WhatsApp | foto (comprime) | JPEG q95 | — | — |
| — | WhatsApp | documento | PNG | — | — |
| — | Instagram | feed | JPEG q95 | — | — |
| — | Instagram | stories | JPEG q95 | — | — |

**Se "documento" passar e "foto" não**, isso vira instrução prática para o fotógrafo — e é
resultado de produto, não só de laboratório.

---

## 4. Removedores por IA

Registro detalhado em `bench/manual/removedores.md`. Aqui só o resumo, com **A7a e A7b
separados** — sem essa separação o número não significa nada, porque quase todo serviço
reencoda em JPEG na saída e o JPEG leva o crédito da destruição (`01-bancada.md` §3.1).

| Data | Ferramenta | Versão/data | Modo | Saída | A7a (IA isolada) | A7b (ponta a ponta) |
|---|---|---|---|---|---|---|
| — | (serviço web) | — | região | — | — | — |
| — | (serviço web) | — | imagem inteira | — | — | — |
| — | (editor, preench. generativo) | — | região | — | — | — |
| — | **LaMa / IOPaint (local)** | — | região | PNG | — | — |

A ferramenta local é a linha de base permanente: é a única que dá saída PNG, roda sem enviar
a imagem e ainda vai existir daqui a seis meses.

---

## 5. Consequências de copy aplicadas

O compromisso da tabela do `00-plano.md` §5, virando registro de execução. Uma linha por
alteração, com o número que a autorizou.

| Data | Número que apareceu | O que mudou na página | Onde |
|---|---|---|---|
| 2026-08-27 | recorte 0% (§1) | ⬜ **pendente** — tirar "resiste a recorte" | `index.html:296`, `:383`, `:398` |
