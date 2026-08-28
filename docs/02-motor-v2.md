# 02 — Motor v2: especificação

_O selo que sobrevive ao caminho real de uma prévia vazada. Substitui o LSB de
`src/page.js:293-321`, mantendo a mesma interface para que os dois sejam medidos pela mesma
bancada ([`01-bancada.md`](01-bancada.md))._

---

## 1. Restrições que definem o desenho

Não são preferências — são princípios já publicados, e o motor tem que caber dentro deles.

| Restrição | Origem | Consequência de projeto |
|---|---|---|
| Roda no navegador, a foto não sobe | `PRODUCT.md` §5.2 | JS puro sobre `ImageData`. Sem servidor, sem WASM pesado |
| Sem modelo aprendido | §5.2 + tamanho de bundle | Exclui HiDDeN, StegaStamp e afins. Fica processamento clássico de sinal |
| Auditável de fora | §5.4 | O esquema é público; a segurança mora **na chave**, não no segredo do método |
| Grava identificador, nunca código | §5.3 | Payload é um ID opaco. Sem JSON, sem nome de pessoa |
| < 5 s por foto num celular médio | `01-bancada.md` §5.2 | Sem busca exaustiva cara no caminho de selagem |
| Honestidade em corpo 24 | §5.1 | Todo limite da §8 vai para a página, não para o rodapé |

---

## 2. Por que o LSB não tem conserto

O LSB grava no **valor exato do pixel**. Toda operação que a imagem sofre no mundo real —
JPEG, reamostragem, print, gama — muda o valor exato do pixel. Não é uma questão de margem
ou de mais redundância: **o LSB não tem nenhuma quantidade invariante para se agarrar.**

Os números da bancada já mostram o formato disso (`00-plano.md` §1): o motor aguenta ruído de
±2 em metade dos pixels (100% de leitura) e morre com brilho +1 (0%). Sobrevive ao dano
grande e morre no pequeno, porque o que importa não é a magnitude — é a **paridade**. Nenhuma
redundância conserta isso.

A Fase 1 do `00-plano.md` melhora o LSB porque é barato e destrava alegações que já estão na
página. Não porque ele vá chegar ao Instagram. Não vai.

---

## 3. Desenho do v2

### 3.1 Onde a marca vive

**Coeficientes de média frequência da DCT 8×8, no canal de luminância.**

- **Luma, não croma.** JPEG subamostra croma (4:2:0) e quantiza croma mais forte. Croma é o
  pior lugar possível para esconder algo que precise sobreviver a JPEG.
- **Média frequência, não baixa nem alta.** Baixa frequência carrega a aparência da imagem
  (mexer ali é visível). Alta frequência é exatamente o que a quantização do JPEG joga fora.
  A faixa média é o único lugar que sobrevive à compressão **e** não aparece para o olho — é
  o mesmo compromisso que todo esquema robusto da literatura faz.
- **Blocos 8×8 alinhados à grade do JPEG.** Se a nossa grade coincidir com a do JPEG, a
  quantização age de forma coerente sobre os nossos coeficientes em vez de espalhar o erro
  entre blocos vizinhos.

### 3.2 A ideia que resolve o recorte: redundância por ladrilho

O motor atual repete o bloco de 2048 bits **ciclicamente em ordem raster**. Por isso qualquer
recorte dessincroniza tudo (`00-plano.md` §1.1) — a repetição é uma fita contínua, e cortar a
fita embaralha todas as cópias.

O v2 troca a fita por **ladrilhos independentes**:

```
+--------+--------+--------+--------+
| tile 0 | tile 1 | tile 2 | tile 3 |   cada ladrilho de 128x128 px
+--------+--------+--------+--------+   carrega o payload INTEIRO,
| tile 4 | tile 5 | tile 6 | tile 7 |   sozinho, do começo ao fim
+--------+--------+--------+--------+
```

Numa foto de 1400×933 dá **70 ladrilhos** — 70 cópias independentes. Recorte de 50% ainda
deixa ~17 ladrilhos inteiros, e **um ladrilho inteiro basta**. A resistência a recorte deixa
de depender de busca de fase e passa a ser propriedade do formato.

Orçamento por ladrilho: 128×128 px = 256 blocos de 8×8 = **256 bits brutos**, contra 96 bits
de payload + ECC. Folga confortável (§3.4).

### 3.3 Como cada bit entra num bloco

Para cada bloco 8×8, DCT 2D, e então **relação entre um par de coeficientes de média
frequência**:

- A chave escolhe o par `(u1,v1), (u2,v2)` daquele bloco dentro da faixa média, e a
  orientação do sinal.
- Grava-se o bit **empurrando a diferença** `C[u1,v1] − C[u2,v2]` para além de `+δ` (bit 1)
  ou aquém de `−δ` (bit 0).
- Lê-se pelo sinal da diferença. Como o valor lido é uma **relação**, não um valor absoluto,
  ela sobrevive a mudanças que escalam ou deslocam a imagem inteira — brilho e contraste
  moderados saem de graça, e a falha de paridade da §2 desaparece por construção.

`δ` é a margem, e é o botão que troca robustez por invisibilidade. Ele não é constante
(§3.6).

### 3.4 Payload e correção de erro

| Campo | Bits | Nota |
|---|---|---|
| Versão do esquema | 4 | Para poder trocar o motor sem quebrar selos antigos |
| **Seal ID** | 80 | Opaco e aleatório. O nome do cliente vive no registro, nunca na foto (§3.4.2) |
| CRC | 12 | **É o que segura o falso positivo** (`01-bancada.md` §5.3) |
| **Total útil** | **96** | |
| Após ECC (BCH ou repetição+RS, taxa ~1/2) | ~192 | Corrige erro de bit espalhado sem precisar de mais cópias |
| Sincronismo do ladrilho | ~32 | Sequência conhecida, marca o começo do ladrilho |
| **Total por ladrilho** | **~224 de 256** | Cabe, com margem |

Duas camadas de redundância, e elas fazem coisas diferentes: **ECC** conserta bits errados
dentro de um ladrilho (dano difuso, tipo JPEG); **múltiplos ladrilhos** conservam a mensagem
quando pedaços inteiros somem (dano localizado, tipo recorte ou inpainting). Um não substitui
o outro.

O CRC merece destaque: hoje "achou ou não achou" se decide com 2 bytes de magic, o que dá
~1/65.536 de falso positivo por imagem — numa galeria de 500 fotos isso deixa de ser
desprezível, e o certificado que o `PLANOS.md` promete estaria atestando entrega errada.
12 bits de CRC sobre payload já derrubam isso várias ordens de grandeza.

#### 3.4.1 Por que 96 bits não é economia — é viabilidade

**Decidido em 2026-08-27** (ver [`04-decisoes.md`](04-decisoes.md) D1). Os dados legíveis
saem da foto e vão para o registro privado; na imagem fica só um identificador opaco.

O ganho **não** é o motor atual aguentar mais. Redundância protege contra erros
**independentes**; compressão JPEG descarta o plano do bit menos significativo **inteiro**,
de uma vez. Todas as cópias falham juntas — é uma falha correlacionada, não N falhas
independentes. A sondagem de `03-resultados.md` §1 mostra isso em duas linhas: ruído ±2 em
metade dos pixels dá 100% (erros independentes, o voto absorve) e brilho +1 dá 0% (atinge as
1913 cópias ao mesmo tempo). **Um milhão de cópias de um sinal num plano descartado continua
sendo zero.**

O ganho real é que o payload menor **torna a mudança de domínio possível**:

| Domínio | Capacidade em 1400×933 |
|---|---|
| LSB (hoje) | 1400 × 933 × 3 = **3,9 Mbit** |
| DCT média frequência, 1 bit por bloco 8×8 na luma | 175 × 116 = **~20 kbit** |

O domínio robusto tem **~190× menos capacidade**. Por isso hoje o tamanho do payload é
irrelevante (com 3,9 Mbit sobrando, 920 bits de JSON ainda rendem 1913 cópias) e no v2 ele
passa a decidir a arquitetura. No orçamento de ladrilho da §3.2 — 256 bits por ladrilho:

| Payload | Com ECC + sincronismo | Cabe? | Consequência |
|---|---|---|---|
| **96 bits** (ID opaco) | ~224 bits | ✅ **1 ladrilho** | ~70 cópias independentes; crop 50% deixa ~17 |
| 920 bits (JSON de hoje) | ~1872 bits | ❌ **8 ladrilhos por cópia** | ~8 cópias, cada uma espalhada; **o recorte destrói quase todas** |

Ou seja: com o JSON dentro, a arquitetura de ladrilhos — que é o que faz recorte funcionar —
não fecha. **O payload menor é pré-requisito do v2, não otimização do v1.**

E os bits economizados não devem virar mais cópias: devem virar **mais área e mais amplitude
por bit**. O detector integra sobre N amostras e a margem efetiva cresce com √N —
quadruplicar a área por bit dobra a margem. É assim que se compra resistência a compressão.

#### 3.4.2 Dois identificadores, não um

`PRODUCT.md` §10 pede um `trace_id` "curto e legível porque aparece no certificado e em
conversa com cliente". Isso conflita com "opaco e não-enumerável dentro da imagem". São
requisitos diferentes e não há motivo para um valor só atender aos dois:

| | Onde vive | Formato | Para quê |
|---|---|---|---|
| `trace_id` | certificado, conversa, tela do app | `A1F3`, curto e legível | humano |
| `seal_id` | **só dentro da imagem** | 80 bits aleatórios, único global | máquina |

Com `seal_id` global e aleatório não é preciso embutir identificador de conta para
desambiguar (o que vazaria qual fotógrafo é), nem checar unicidade no ato de selar — o que
seria impossível offline de qualquer jeito.

⚠️ **Defeito vivo no código:** `newId()` (`src/page.js:327`) gera `'A'` + 4 hex = **16 bits de
entropia**, 65.536 valores. Numa galeria de 500 prévias a chance de colisão é de **~85%**. Com
o ID sendo o único elo entre a foto e o registro, colisão não é incômodo — é um certificado
datado com o nome da pessoa errada. Corrigir na Fase 1 (`00-plano.md` §4).

#### 3.4.3 O que isso custa

Ler o selo deixa de dar a resposta sozinho: sem o registro, o ID é um número sem significado.

- **Plano grátis não regride** — o `localStorage` continua mapeando ID → dados.
- **Terceiro verificando** precisa do servidor, mas isso já era o plano (§9 do `PRODUCT.md`).
- **O registro deixa de ser conveniência e vira o produto.** Se ele some, todo selo emitido
  vira ruído. Isso reforça a tese do §7 e promove export/backup de "bom ter" a requisito.

Em compensação, fecha um vazamento que o produto **cria hoje**: uma prévia selada carrega
`"Maria Silva"` em texto claro (`src/page.js:355`), então uma foto vazada vaza o nome da
cliente junto. E o §8 continua honrado — consultar um ID manda 96 bits pela rede, não a foto.

### 3.5 Chave

**Decidido em 2026-08-27** (ver [`04-decisoes.md`](04-decisoes.md) D2).

A chave decide a escolha dos pares de coeficientes por bloco, a permutação de qual bit cai em
qual bloco e a sequência de espalhamento de sinal.

#### 3.5.1 A chave existe por causa da forja, não do sigilo

A justificativa que importa é uma só, e não é a mais óbvia: **sem chave, qualquer pessoa
consegue gravar um selo apontando para qualquer entrega.** O esquema é público por princípio
(§5.4) e determinístico. Numa disputa, o acusado responde "você plantou isso depois" — e está
tecnicamente certo, porque qualquer um poderia ter plantado.

**Sem chave não existe produto de prova.** As outras duas coisas que a chave compra — o
destinatário não achar a própria marca, e remoção dirigida ficar cara — são bônus.

#### 3.5.2 "Verificar" são três operações, com confianças diferentes

O conflito aparente entre chave e auditabilidade de terceiro vem de tratar "verificar" como
uma coisa só. São três:

| Operação | Quem precisa fazer | Precisa de segredo? |
|---|---|---|
| Detectar que existe um selo Latente | qualquer um | não |
| Ler **qual** entrega é | fotógrafo / servidor | sim — chave de espalhamento |
| Confiar que não foi forjado | **o terceiro** | não — **assinatura**, que é outra primitiva |

"A chave que esconde a marca" e "o segredo que prova autoria" são objetos diferentes: a
primeira é simétrica e tem que ficar secreta; a segunda é assimétrica e a metade que o
terceiro usa é **pública**.

#### 3.5.3 Sigilo e verificabilidade são separados no tempo

É isto que destrava o desenho. O sigilo serve **enquanto a foto circula sem ninguém saber que
está marcada**. A verificação independente serve **depois que a disputa começou**. Os dois
momentos nunca coexistem — quando há advogado na conversa, o vazamento já aconteceu e o
sigilo daquela entrega já cumpriu a função.

Portanto: **chave por entrega, derivada e revelável individualmente.**

```
k_entrega = HKDF(chave_mestra_da_conta, seal_id)
```

| Momento | Estado |
|---|---|
| Entrega normal | Cada prévia com chave própria; o destinatário não acha a marca |
| Disputa | O fotógrafo publica **a chave daquela entrega**; qualquer perito extrai e confere sozinho, com qualquer ferramenta — §5.4 volta a valer inteiro |
| Sempre | Revelar a entrega #47 não expõe a #48. As outras seguem protegidas |

O `/verificar/:id` fica assim: por padrão devolve o **registro assinado** (data, hash,
entrega) — que é exatamente o que o §9 pedia, "conferir que o certificado é real". Em disputa,
a chave liberada tira o terceiro da dependência do servidor.

#### 3.5.4 O compromisso temporal — grátis agora, impossível depois

Se a chave é revelada mais tarde, abre-se um ataque: o fotógrafo **escolhe a chave depois de
ver a foto vazada**, procurando uma que faça ruído decodificar para a entrega que ele quer
acusar.

A defesa não é criptografia nova, é ordem cronológica: **`seal_id` e o registro têm que estar
assinados e datados no momento da selagem**, antes de o vazamento existir. Como a chave é
derivada deterministicamente do `seal_id`, revelá-la depois é verificável — ela é a única
chave que aquele registro podia produzir, e o registro é anterior.

**Isso custa quase nada se for feito agora e é impossível de acrescentar depois:** todo selo
emitido antes dessa estrutura existir nunca vai conseguir provar que não foi fabricado a
posteriori. Decidir antes da primeira migração (`PRODUCT.md` §15.2 ainda tem o backend em
aberto).

#### 3.5.5 Quem guarda a chave mestra

| Opção | Ganha | Perde |
|---|---|---|
| **Fotógrafo** (derivada de senha, no cliente) | A Latente não consegue forjar nada | Perder a senha perde todos os selos; extração no servidor fica impossível |
| **Latente** ← escolhido | UX funciona; verificação por link funciona | Tecnicamente a Latente **pode** gerar um selo em nome de qualquer conta |

Escolhida a segunda, **com o rótulo dito em voz alta**: o valor probatório do produto já passa
inteiro pelo registro datado da Latente, e fingir o contrário é teatro. O que se pode afirmar
com precisão é que a Latente não consegue fazer isso **retroativamente** sem quebrar a cadeia
do registro assinado.

**Limite honesto, que vai escrito junto:** contra a hipótese "fotógrafo e Latente combinaram",
nada disto resolve. Isso exige âncora externa — carimbo RFC 3161 ou log de transparência —,
que `pesquisa/04-certificado-como-produto.md` já colocou como evolução e não primeiro corte.
Não vender como mais do que é.

### 3.6 Invisibilidade: máscara perceptual

Um `δ` fixo é visível no céu e desperdiçado na renda. `δ` é modulado por bloco, a partir de:

- **variância local** — bloco texturizado esconde mais, `δ` sobe;
- **luminância** — a lei de Weber diz que a sensibilidade a diferença cai nos extremos; sombra
  fechada e branco estourado toleram mais em termos absolutos;
- **teto de segurança** em regiões chapadas, para nunca produzir bandeamento.

O vestido branco em sol aberto (`01-bancada.md` §2.1) é o pior caso exatamente aqui: chapado,
claro e no centro da atenção. É a foto que decide o `δ` do produto, e é por isso que são 5 no
corpus.

### 3.7 Sincronismo — a parte difícil, e ela é escalonada

Achar a grade de ladrilhos numa imagem que foi redimensionada, recortada e girada é o
problema central da área. Honestamente escalonado:

| Etapa | Cobre | Como |
|---|---|---|
| **v2.0** | JPEG, brilho/contraste, recorte **alinhado ao ladrilho** | Normalizar para uma largura canônica antes de extrair. Resolve reamostragem quando a proporção se manteve |
| **v2.1** | Recorte arbitrário | Varredura de deslocamento sobre **um período de ladrilho** (128×128 em passos de 4 px = 1024 posições), com rejeição rápida pela sequência de sincronismo antes de tentar decodificar |
| **v2.2** | Rotação pequena e escala desconhecida | Sinal-piloto e busca por pico de autocorrelação. **Caro, e pode não valer a pena** |
| **fora de escopo** | Afim completa, regeneração por difusão | §8 |

**v2.0 já é o produto** — cobre os caminhos 2, 3 e 7 do modelo de ameaça, que são a maioria
esmagadora dos vazamentos. v2.1 cobre o caminho 5. v2.2 só entra se a bancada mostrar que
rotação aparece de verdade no mundo real; até lá é limite declarado, não dívida.

---

## 4. Etapas de entrega

| Etapa | O que entra | Portão (`01-bancada.md` §5.2) |
|---|---|---|
| **v1.5** | Fase 1 do `00-plano.md`: busca de fase, payload opaco, CRC, bug do rastreio | Recorte 50% ≥ 90% · brilho ±1 ≥ 90% · FPR 0/200 |
| **v2.0** | DCT + ladrilhos + ECC + chave + máscara | JPEG q75 ≥ 95% · Instagram ≥ 90% · SSIM ≥ 0,99 |
| **v2.1** | Varredura de deslocamento | A10 (recorte 50% → JPEG q75) ≥ 80% |
| **v2.2** | Piloto para rotação/escala | Só se a bancada justificar |

O v1.5 não é desperdício: ele é a **linha de base honesta** contra a qual o v2 é medido, e
entrega hoje as correções de privacidade (payload opaco) e de falso positivo (CRC), que valem
independentemente do motor.

---

## 5. Interface (a mesma para todo motor)

Criada na Fase 0 para que página e bancada troquem de motor sem tocar em nada em volta:

```js
// src/engine/index.js
export const engines = { lsb, lsbV15, dct }

// todo motor implementa exatamente isto:
//   seal(imageData, { traceId, key }) -> { imageData, stats }
//     stats: { tiles, psnr, ssim, ms }
//   read(imageData, { key })          -> { ok, traceId, confidence, tilesRead, ms }
//   name, version, capabilities: { crop, jpeg, resize, keyed }
```

Duas regras:

1. **A página e a bancada importam o mesmo módulo.** Bancada que reimplementa o motor mede
   ficção (`01-bancada.md` §7.1).
2. **`capabilities` é a fonte da verdade da copy.** A landing lê o que ela pode alegar dali —
   é o princípio 1 virando código em vez de disciplina.

---

## 6. Migração dos selos existentes

Os 4 bits de versão (§3.4) permitem `read()` tentar os motores em ordem e dizer qual achou.
Selos LSB antigos continuam legíveis. **Nada de re-selar foto já entregue** — ela já está na
mão do cliente; re-selar produz uma segunda imagem que não é a que vazou.

---

## 7. Riscos, na ordem em que provavelmente vão doer

| Risco | Como aparece | O que fazer |
|---|---|---|
| **Sincronismo não converge** | v2.1 fica lento demais ou erra muito | Entregar v2.0 e declarar recorte como limite. Não é fracasso — é a maior parte do valor |
| **Invisibilidade vs. robustez não fecha** | Passa em JPEG mas aparece no vestido branco | `δ` menor + mais ladrilhos. Se não fechar, **a invisibilidade ganha**: uma marca visível destrói o produto, uma marca frágil só limita a alegação |
| **Lento no celular** | >5 s por foto | DCT por blocos é paralelizável; Web Worker + `OffscreenCanvas`. Selar em lote vira fila com progresso |
| **Chave quebra a verificação pública** | §3.5 | **Decidir antes de codar**, não depois |
| **JPEG q40 mata tudo** | Plataforma agressiva demais | Vira limite declarado com número. Ninguém sobrevive a tudo, e dizer isso é o produto |

---

## 8. O que o v2 explicitamente **não** vai fazer

Isto vai para a página junto com os números — é a mesma promessa do credo, com mais precisão:

- **Não sobrevive a regeneração por IA da imagem inteira** (img2img, upscale por difusão). O
  pixel é reescrito do zero; não sobra sinal. Nenhum concorrente resolve isso, e a bancada vai
  medir para que se possa dizer *quanto* em vez de *se*.
- **Não sobrevive a ataque dirigido de quem conhece o esquema e tem a imagem original.** Já
  está na FAQ e continua verdade.
- **Não é carimbo de tempo confiável.** Quem data é o registro + o certificado, não o selo
  (`PLANOS.md`, Estúdio).
- **Não identifica pessoa.** Identifica **entrega**. A ligação entrega→pessoa mora no
  registro, sob a conta do fotógrafo — que é o que o §3 do `PRODUCT.md` sempre disse.
