# 01 — Bancada: protocolo de medição

_O aparelho que produz os números do `00-plano.md`. Vale para o motor LSB atual e para o
motor v2 — a graça é medir os dois com a mesma régua._

**Regra que não se negocia:** os limiares da §5 são **pré-registrados**. Estão escritos antes
de qualquer medição, e não se mexe neles depois de ver o resultado. Um limiar ajustado
depois do fato não é engenharia, é marketing.

---

## 1. Onde a bancada mora

```
bench/
  corpus/           # fotos de entrada (não versionadas — ver §2.3)
  attacks/          # um módulo por ataque, todos com a mesma assinatura
  out/              # imagens atacadas + CSV bruto (não versionado)
  run.mjs           # roda a escada inteira, escreve out/resultados.csv
  report.mjs        # CSV -> a tabela de docs/03-resultados.md
  manual/           # entradas dos round-trips manuais (§4)
```

Roda em Node, importando **o mesmo módulo que a página importa** (`src/engine/*`, criado na
Fase 0). Se a bancada reimplementar o motor, ela mede uma ficção — esse é o erro clássico
desse tipo de teste.

Dependências: `sharp` (encode/decode JPEG/PNG, resize, rotate) e mais nada. Sem framework de
teste; a saída é um CSV.

---

## 2. Corpus

### 2.1 Tamanho e composição

30 fotos, escolhidas para cobrir o que quebra marca d'água — não para ficarem bonitas.

| Classe | Qtd | Por que está aqui |
|---|---|---|
| Vestido de noiva em sol aberto | 5 | **Pior caso.** Branco estourado = região chapada, sem textura onde esconder energia. É onde a marca aparece ou some. |
| Pele em close (retrato) | 5 | Gradiente suave; artefato aqui é visível na hora |
| Terno escuro / sombra fechada | 4 | Pouca faixa dinâmica na base; onde quantização de JPEG é mais agressiva |
| Contraluz / céu limpo | 4 | Céu é a superfície chapada mais comum, e a mais delatora |
| Festa com ISO alto (granulado) | 4 | Ruído do sensor mascara a marca — melhor caso, serve de teto |
| Cena com muita textura (mata, renda, bouquet) | 4 | Onde a marca some fácil; serve de referência otimista |
| Sintéticas (chapado, gradiente puro, ruído) | 4 | Controle determinístico, reproduzível sem depender de arquivo |

Cada foto entra em três resoluções: **4000 px** (saída de câmera), **1400 px** (o que a
página produz hoje) e **1080 px** (o que o Instagram entrega). Total: 90 imagens base.

### 2.2 Uma foto não basta

O resultado de marca d'água varia mais entre imagens do que entre parâmetros do ataque. Um
número tirado de uma foto não é um número, é uma anedota. **Todo resultado publicado é
mediana + pior caso sobre o corpus**, nunca a média (a média esconde a foto que falhou, e é
a foto que falhou que vira reclamação de cliente).

### 2.3 Regra operacional inegociável

**Nenhuma foto de cliente real entra no corpus.** Os ataques da §3 A7 mandam a imagem para
serviços web de terceiros. Subir a prévia de um casamento real para um removedor por IA seria
vazar a foto de um cliente para testar uma ferramenta antivazamento — e contradiz o princípio
2 do `PRODUCT.md` na cara. Use foto própria, foto de ensaio autorizado ou banco licenciado.
`bench/corpus/` fica no `.gitignore`; o que se versiona é o manifesto (nome, origem,
licença), não o arquivo.

---

## 3. A escada de ataques

Cada ataque é uma função `(ImageData, params) -> ImageData`. Roda em varredura completa:
30 fotos × 3 resoluções × cada linha abaixo.

| ID | Ataque | Parâmetros | Por que importa |
|---|---|---|---|
| **A0** | identidade | — | Controle. Se A0 não der 100%, o resto não significa nada |
| **A1** | JPEG | q = 95, 85, 75, 60, 40 | O ataque mais comum do mundo. q75 ≈ WhatsApp, q60–70 ≈ Instagram |
| **A2** | Redimensionar | 100%, 75%, 50%, 25% + volta ao tamanho original | Reamostragem pura, separada do JPEG |
| **A3** | Recorte | 90%, 75%, 50%, 1:1 quadrado; centrado **e** deslocado | Já sabemos que dá 0% hoje (`00-plano.md` §1). Mede a Fase 1 |
| **A4** | Print de tela | resize p/ 1080p + PNG, e + JPEG q80 | O caminho nº 1 do modelo de ameaça |
| **A5** | Brilho / contraste / gama | ±1, ±4 níveis; contraste ±10%; gama 0,95 e 1,05 | Achou a falha de paridade (`00-plano.md` §1.1). Gama é o teste honesto: nenhum editor real soma inteiro |
| **A6** | Rotação | 0,3° · 0,5° · 1° (com recorte de borda) | Desalinha qualquer grade de bloco; é o teste de sincronismo do v2 |
| **A7** | **Removedor por IA** | ver §3.1 | A pergunta que a pesquisa mandou responder |
| **A8** | Upscale / "enhance" por IA | 2× | Cada vez mais comum antes de postar; regenera pixel |
| **A9** | Ruído | ±1/±2 em 5%, 30%, 50% dos pixels | Já medido; fica como regressão |
| **A10** | **Combinados** | A7→A1(q70); A3(50%)→A1(q75); A4→A1 | O mundo real nunca aplica um ataque só. **É a linha que conta.** |

### 3.1 Como testar removedor por IA sem produzir um número sem sentido

O erro fácil: mandar a imagem para um serviço web, ele devolve JPEG, o selo morreu, e você
conclui "a IA destrói o selo". **Não destruiu — o JPEG da saída destruiu.** As duas causas
precisam ser separadas.

Protocolo:

1. Selar a foto e salvar **PNG**.
2. **Sobrepor uma marca d'água visível falsa** (é isso que o removedor vai procurar). Sem ela
   as ferramentas não têm o que fazer e o teste não representa o cenário real.
3. Passar pelo removedor. Registrar sempre: ferramenta, versão/data, modo, **formato e
   tamanho da saída**.
4. **Medir duas vezes:**
   - **A7a — efeito isolado da IA:** se a saída vier em PNG, extrair direto. Se só sair JPEG,
     rodar o mesmo JPEG na foto selada *sem* passar pelo removedor (grupo de controle) e
     comparar. A diferença entre os dois **é** o efeito da IA.
   - **A7b — efeito de ponta a ponta:** o que sobra depois da ferramenta do jeito que ela
     entrega. É este que vale para o cliente.

Cobrir os dois modos, porque eles têm resultados opostos (`00-plano.md` §3.1):

- **modo região** — marcar só o retângulo do logo. Toca 2–5% dos pixels.
- **modo imagem inteira** — regeneração/img2img/upscale. Reescreve tudo.

**Ferramentas:** testar pelo menos 3, sendo **uma delas local**. As categorias:

| Categoria | Papel no teste |
|---|---|
| Serviço web de remoção de marca d'água (tipo `dewatermark.ai`, `watermarkremover.io`) | O que o cliente real usa. Verificar quais existem e funcionam **na data do teste** — essa categoria troca de nome toda hora |
| Preenchimento generativo de editor (Photoshop, Canva, editor do celular) | O caminho de quem já tem a ferramenta na mão |
| **Inpainting local open-source (LaMa / IOPaint)** | **Indispensável.** É o único que roda sem enviar a imagem, dá saída PNG e é reproduzível daqui a seis meses. Os outros somem; este vira a linha de base permanente |

Registrar tudo em `bench/manual/removedores.md`: data, ferramenta, versão, modo, formato de
saída, e o arquivo antes/depois.

---

## 4. Round-trips manuais (WhatsApp e Instagram)

Não dá para automatizar e não dá para pular — são os caminhos 2 e 3 do modelo de ameaça, e
nenhum simulador de JPEG substitui o pipeline real (que faz resize + reencode + às vezes
recorte, com parâmetros que ninguém publica).

Procedimento, 10 fotos do corpus:

1. Selar → exportar PNG e JPEG q95.
2. **WhatsApp:** mandar como *foto* (comprime) e como *documento* (não comprime). Baixar as
   duas pontas. A comparação foto-vs-documento sozinha já é um resultado publicável — se o
   selo sobrevive como documento, existe uma instrução prática para dar ao fotógrafo.
3. **Instagram:** postar no feed e no Stories, baixar de volta na melhor qualidade possível.
4. Extrair e registrar em `bench/manual/roundtrips.md` com data — **as plataformas mudam a
   compressão sem avisar, então todo número desses tem prazo de validade e a data faz parte
   do resultado.**

---

## 5. Métricas e limiares pré-registrados

### 5.1 O que se mede

| Métrica | Definição | Por que |
|---|---|---|
| **Taxa de detecção** | % de imagens em que o payload sai **exatamente** igual | É a única que interessa ao usuário. "Quase" não rastreia ninguém |
| **BER antes da correção** | fração de bits errados antes do ECC | Diagnóstico: diz se falta margem ou se falta sincronismo |
| **Falso positivo (FPR)** | detecções em **200 imagens nunca seladas** | Ver §5.3 |
| **Falso positivo cruzado** | extrair com a chave B uma imagem selada com a chave A | Só v2. Confusão de destinatário é pior que não detectar |
| **PSNR / SSIM** | contra o original | Invisibilidade objetiva |
| **Teste cego A/B** | 5 pessoas, 20 pares, escolher a selada | Invisibilidade subjetiva. Alvo: **acerto ≈ 50%** (chance) |
| **Tempo** | selar e extrair, celular médio | O ICP trabalha no celular. >10 s por foto mata o fluxo em lote |

### 5.2 Portões (pré-registrados em 2026-08-27)

**Fase 1 — motor LSB corrigido:**

| Condição | Limiar |
|---|---|
| A0 controle | 100% |
| A3 recorte central 50%, sem reencode | **≥ 90%** |
| A5 brilho ±1 (falha de paridade resolvida) | **≥ 90%** |
| FPR | **0 em 200** |
| SSIM | ≥ 0,995 |

**Fase 3 — motor v2 (vai para a landing e para o preço só se passar em tudo):**

| Condição | Limiar | Justificativa |
|---|---|---|
| A1 JPEG q75 | **≥ 95%** | Abaixo disso não sobrevive a WhatsApp |
| A1 JPEG q60 | ≥ 85% | Faixa do Instagram |
| A2 resize 50% | ≥ 90% | Toda plataforma redimensiona |
| A3 recorte 50% | ≥ 90% | Recorte para feed é rotina |
| A10 recorte 50% → JPEG q75 | **≥ 80%** | **O portão que mais importa: é o caminho real** |
| A4 print de tela | ≥ 70% | Ambicioso de propósito; se falhar, vira limite declarado |
| Round-trip Instagram (§4) | **≥ 90%** | É a promessa que o `PLANOS.md` faz para cobrar |
| FPR | **< 1 em 10.000** | Ver §5.3 |
| SSIM | ≥ 0,99 · A/B cego ≤ 60% | Se aparecer, o produto perdeu o sentido |
| Tempo por foto (celular) | < 5 s | Lote por galeria depende disso |

### 5.3 O falso positivo é o número que ninguém mede e que decide se isso é forense

Uma marca d'água que às vezes "encontra" assinatura numa foto **nunca selada** não é prova de
nada — e como o certificado (`PLANOS.md`, Estúdio) vai atestar exatamente isso, um falso
positivo não é bug de detecção: **é um documento errado com o nome de uma pessoa errada.**

Hoje o motor separa "achou" de "não achou" com **2 bytes de magic** (`LT`) mais uma checagem
de tamanho. Uma imagem aleatória tem chance ~1/65.536 de passar o magic por acaso — o que,
numa galeria de 500 fotos rodada algumas vezes, deixa de ser desprezível. Daí o item 1.3 da
Fase 1 (CRC no bloco) não ser cosmético.

Protocolo: 200 fotos nunca seladas (fora do corpus, para não vazar viés) na Fase 1; 10.000
sintéticas na Fase 3.

---

## 6. Como rodar

```bash
node bench/run.mjs --engine=lsb              # linha de base atual
node bench/run.mjs --engine=lsb-v1.5         # depois da Fase 1
node bench/run.mjs --engine=dct --compare=lsb
node bench/report.mjs                        # atualiza docs/03-resultados.md
```

Saída bruta em `bench/out/resultados.csv`, uma linha por
`(foto, resolução, ataque, parâmetro, motor)` com detecção, BER, confiança, PSNR, SSIM e
tempo. **O CSV bruto é o registro** — a tabela do `03-resultados.md` é uma vista dele, e
qualquer número citado na landing tem que ser rastreável até uma linha do CSV.

---

## 7. Erros que invalidam a bancada

Lista de conferência antes de acreditar em qualquer resultado:

1. **Reimplementar o motor na bancada** em vez de importar `src/engine/*`. Mede ficção.
2. **Medir sem grupo de controle no A7.** Vira "a IA matou" quando foi o JPEG (§3.1).
3. **Publicar média em vez de mediana + pior caso** (§2.2).
4. **Rodar uma foto só.** Ver §2.2.
5. **Esquecer o falso positivo.** Sem ele, "detecção 99%" pode significar "detecta tudo,
   inclusive o que não existe" (§5.3).
6. **Mexer no limiar depois de ver o número.** É o único erro desta lista que não é técnico —
   e é o que o princípio 1 do `PRODUCT.md` existe para impedir.
7. **Testar só PNG.** O fotógrafo entrega JPEG.
8. **Round-trip sem data.** Plataforma muda compressão em silêncio (§4).
