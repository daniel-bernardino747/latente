# 04 — Decisões fechadas

_Decisões de arquitetura já tomadas. Não se reabrem sem motivo novo — e "motivo novo" é
número da bancada ou fato do mercado, não preferência._

Decisões **em aberto** continuam no `PRODUCT.md` §15. Quando uma fecha, ela vem para cá com
data e com as consequências que gerou.

| # | Decisão | Data | Estado |
|---|---|---|---|
| [D1](#d1) | O que vai dentro da imagem: identificador opaco, dados no registro privado | 2026-08-27 | fechada |
| [D2](#d2) | Chave: por entrega, derivada, revelável na disputa | 2026-08-27 | fechada |

---

<a id="d1"></a>
## D1 — Dentro da imagem vai só um identificador opaco

**Decidido em 2026-08-27.** Detalhe técnico em [`02-motor-v2.md`](02-motor-v2.md) §3.4.1–3.4.3.

### Decisão

A foto carrega **96 bits**: 4 de versão, **80 de `seal_id` aleatório**, 12 de CRC. Cliente,
canal, etapa e data saem da imagem e passam a viver **só no registro** — `localStorage` no
plano grátis, banco na nuvem com conta.

Dois identificadores separados, porque os requisitos são diferentes:

| | Onde vive | Formato |
|---|---|---|
| `trace_id` | certificado, conversa, tela | curto e legível (`A1F3`) |
| `seal_id` | só dentro da imagem | 80 bits aleatórios, único global |

### Por quê

**1. É pré-requisito do v2, não otimização do v1.** O ganho não é o motor atual aguentar
mais — redundância só protege contra erros independentes, e o JPEG descarta o plano do LSB
inteiro de uma vez. O ganho é caber no domínio robusto, que tem ~190× menos capacidade
(3,9 Mbit no LSB contra ~20 kbit na DCT de média frequência). Com 96 bits o payload cabe em
**um ladrilho** de 128×128 px, dando ~70 cópias independentes; com os 920 bits do JSON de hoje
seriam **8 ladrilhos por cópia**, e a arquitetura que faz o recorte funcionar não fecha.

**2. Fecha um vazamento que o produto cria hoje.** `src/page.js:355` embute
`JSON.stringify(rec)` — o nome da cliente em texto claro dentro da foto. Uma prévia vazada
vaza o nome da cliente junto, pela ferramenta que deveria protegê-la. No ICP de casamento o
adversário **é** o destinatário, que hoje extrai a marca e lê o próprio nome.

**3. Alinha o código ao princípio 3** (`PRODUCT.md` §5.3, "grava identificador, nunca
código"): hoje grava identificador **e** dados pessoais.

### Consequências

- **O registro deixa de ser conveniência e vira o produto.** Se ele some, todo selo emitido
  vira ruído. Export e backup sobem de "bom ter" para requisito.
- **Ler o selo não dá mais a resposta sozinho.** Plano grátis não regride (ledger local faz o
  mapa); terceiro precisa do servidor, o que já era o plano (§9).
- **`PRODUCT.md` §8 ganha uma linha:** consultar um `seal_id` manda 96 bits pela rede. O
  pixel continua não subindo.
- **`PRODUCT.md` §10 muda:** `Delivery` passa a ter `trace_id` **e** `seal_id`.
- **Defeito a corrigir na Fase 1:** `newId()` (`src/page.js:327`) dá `'A'` + 4 hex = **16 bits**,
  65.536 valores. Numa galeria de 500 prévias a chance de colisão é **~85%** — e colisão aqui
  é um certificado datado com o nome da pessoa errada.
- **Onde gastar os bits economizados:** mais área e mais amplitude por bit, não mais cópias. O
  detector integra sobre N amostras e a margem cresce com √N.

---

<a id="d2"></a>
## D2 — Chave por entrega, derivada, revelável na disputa

**Decidido em 2026-08-27.** Detalhe técnico em [`02-motor-v2.md`](02-motor-v2.md) §3.5.

### Decisão

```
k_entrega = HKDF(chave_mestra_da_conta, seal_id)
```

- Chave **por entrega**, não por conta. Revelar a entrega #47 não expõe a #48.
- O registro é **assinado e datado no momento da selagem**, antes de qualquer vazamento.
- `/verificar/:id` devolve por padrão o **registro assinado**; em disputa o fotógrafo libera a
  chave daquela entrega e o terceiro extrai sozinho, com qualquer ferramenta.
- **A chave mestra fica com a Latente**, com o rótulo dito em voz alta.

### Por quê

**A chave existe por causa da forja, não do sigilo.** Sem chave, o esquema é público (§5.4) e
determinístico, então qualquer pessoa grava um selo apontando para qualquer entrega. Numa
disputa o acusado responde "você plantou depois" e está tecnicamente certo. **Sem chave não
existe produto de prova.** O destinatário não achar a marca e a remoção dirigida ficar cara
são bônus.

**O conflito com auditabilidade era falso.** "Verificar" são três operações com confianças
diferentes: *detectar* que há selo (ninguém precisa de segredo), *ler qual entrega é* (precisa
da chave simétrica), *confiar que não foi forjado* (precisa de **assinatura**, cuja metade
pública é publicável). A chave que esconde e o segredo que prova autoria são objetos
criptográficos diferentes.

**Sigilo e verificabilidade são separados no tempo.** O sigilo serve enquanto a foto circula
sem ninguém saber que está marcada; a verificação independente serve depois que a disputa
começou. Os dois momentos nunca coexistem — quando há advogado na conversa, o sigilo daquela
entrega já cumpriu a função.

### Consequências

- **O compromisso temporal é obrigatório desde a primeira migração.** Se a chave é revelada
  depois, abre-se o ataque de **escolher a chave depois de ver a foto vazada**. A defesa é
  cronológica: `seal_id` e registro assinados e datados na selagem. Como a chave é derivada
  deterministicamente do `seal_id`, revelá-la depois é verificável. **Custa quase nada agora e
  é impossível de acrescentar depois** — selo emitido antes disso nunca vai provar que não foi
  fabricado a posteriori.
- **§5.4 ("auditável, nada de confie em nós") continua valendo**, mas em dois tempos: no dia a
  dia o terceiro confere a assinatura do registro; na disputa ele extrai por conta própria.
- **A Latente pode, tecnicamente, gerar um selo em nome de qualquer conta.** Isso vai escrito,
  não escondido. O que se afirma com precisão: ela não consegue fazer isso **retroativamente**
  sem quebrar a cadeia do registro assinado.
- **Limite honesto:** contra "fotógrafo e Latente combinaram", nada disto resolve. Exige
  âncora externa (RFC 3161 ou log de transparência), que
  `pesquisa/04-certificado-como-produto.md` já colocou como evolução, não primeiro corte.
- **`PRODUCT.md` §10 muda:** `Delivery` ganha assinatura e carimbo de selagem.

### Alternativa descartada

**Chave mestra no cliente, derivada de senha.** A Latente não conseguiria forjar nada — mas
perder a senha perderia todos os selos, e extração no servidor ficaria impossível.
Descartada porque o valor probatório do produto já passa inteiro pelo registro datado da
Latente; fingir o contrário seria teatro. Reabrir só se algum cliente exigir que a Latente
não possa forjar — aí o custo de UX passa a valer.
