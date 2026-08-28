# Estado do projeto — pausado

_Congelado em 2026-08-28. Este é o documento de entrada: leia antes de qualquer outro se
você está retomando a Latente depois de um tempo._

---

## 1. O que aconteceu

O projeto foi **pausado**, não abandonado. A landing page passou a ser usada como **peça de
portfólio**: ela apresenta a Latente como produto acabado, com os três planos escritos no
presente, porque o objetivo dela agora é demonstrar trabalho — não validar mercado.

**A landing e a realidade divergem de propósito.** Todo o resto deste repositório continua
sendo a verdade. Se um dia o produto voltar a andar, o primeiro passo é reconciliar as duas.

### O que a landing afirma e o código não faz

| Afirmação na página | Realidade |
|---|---|
| Certificado de entrega, registro na nuvem, selo em lote | não existe — v1 nunca foi construído |
| Selo robusto a recompressão (DCT) sobrevive ao Instagram | não existe — só o LSB do v0 roda; ver `docs/02-motor-v2.md` |
| Verificação por link | não existe |
| API + monitor automático | não existe |
| Assinar o Estúdio / R$ 39 por mês | não há cobrança, conta nem backend |
| Resistência a removedor de marca d'água por IA | **nunca foi medido** (`docs/03-resultados.md` §1) |

O rodapé da página diz que planos e operação são ficcionais. **Essa linha não sai.** Ela é o
que separa peça de portfólio de propaganda enganosa — e é a única ressalva que restou depois
que as etiquetas `em breve` foram removidas.

### O que na landing é real

A demo de **Selar / Rastrear** funciona de verdade: motor LSB redundante, voto de maioria,
visualizador da diferença ×60, registro em `localStorage`. Roda inteira no navegador, sem
servidor. É isso que se pode mostrar rodando sem ressalva nenhuma.

---

## 2. Onde retomar (ordem sugerida)

1. **Reverter a copy ficcional** — este arquivo lista exatamente o que foi inflado. `git log`
   tem o estado honesto anterior.
2. **Fase 0 do `docs/00-plano.md`:** extrair o motor de `src/page.js` para `src/engine/`, para
   que página e bancada importem o mesmo código. Hoje `bench/probe-lsb.mjs` carrega uma
   **cópia** do motor — dívida declarada no cabeçalho do próprio arquivo.
3. **Construir a bancada** (`docs/01-bancada.md`) e preencher `docs/03-resultados.md`.
4. Só então decidir entre v1 (conta + certificado) e v2 (motor robusto).

---

## 3. Todos os pontos em aberto

Nada abaixo foi resolvido. Cada item aponta para onde ele está descrito por inteiro.

### 3.1 Decisões de produto — `PRODUCT.md` §15

- **A licença típica permite o comprador republicar?** Decide o desfecho da demo e da copy.
  Perguntar a fotógrafos, não deduzir.
- **Backend do v1.** Proposta em aberto: BaaS gerenciado (Postgres + link mágico + storage).
- **Preço do Estúdio antes do selo robusto.** R$ 39 se sustenta só com lote + certificado +
  registro na nuvem?
- **Escopo do certificado.** Auto-declarado datado vs. carimbo de tempo de terceiro
  (ICP-Brasil / RFC 3161).

### 3.2 Perguntas de mercado — `PLANOS.md`

- **O selo LSB sobrevive a um removedor de marca d'água por IA?** Empírica, nunca medida.
  É o teste que decide se o reposicionamento do ICP é defensável
  (`pesquisa/01-reposicionamento-icp.md` §3).
- **O fotógrafo brasileiro quer cobrar?** A tese inteira do certificado depende disso. A
  evidência de 30 dias sugere que o mecanismo real de cobrança é **exposição pública**, não
  documento. Item 3 do `pesquisa/02-roteiro-entrevista.md`.

### 3.3 Buracos técnicos conhecidos

- **Recorte mata o selo — 0%, não "degrada".** `extract()` mapeia bit ← `k % 2048` em ordem
  raster, sem busca de offset. Uma coluna a menos já quebra (`docs/00-plano.md` §1.1).
- **Brilho ±1 mata o selo.** Passa ou falha por paridade, não por magnitude. Robustez por
  sorte não é robustez.
- **`newId()` dá 16 bits** (`src/page.js:327`, `'A'` + 4 hex). Numa galeria de 500 prévias a
  chance de colisão é **~85%** — e colisão aqui é um certificado datado com o nome errado.
  Corrigir junto com o `seal_id` de 80 bits da decisão D1.
- **`src/page.js:358` embute `JSON.stringify(rec)`** — o nome da cliente em texto claro dentro
  da foto. A prévia que vaza vaza a cliente junto. Fechado em tese pela D1
  (`docs/04-decisoes.md`), **não implementado**.
- **A bancada carrega uma cópia do motor** e pode divergir sem avisar.
- **Não há export confiável** do arquivo selado em todo ambiente.
- **Nada sincroniza** entre dispositivos: o registro é `localStorage`.

### 3.4 Nunca medido — `docs/03-resultados.md`

JPEG · reamostragem · **print de tela** · round-trip de WhatsApp · round-trip de Instagram ·
removedor por IA · taxa de falso positivo.

Regra que vale se o projeto voltar: número que não está em `docs/03-resultados.md` não existe,
e os limiares foram **pré-registrados em 2026-08-27** — não se mexe neles depois de ver o
resultado.

### 3.5 Ideias levantadas e não desenvolvidas (2026-08-28)

Da conversa sobre print e repostagem. Nenhuma virou decisão:

- **Entrega por link, com selo por visualização.** A entrega deixa de ser arquivo e vira link
  por destinatário; cada renderização recebe um `seal_id` novo, e o print **herda** o selo da
  renderização que capturou. Dá "quem", "quando" e "de qual sessão", e permite revogar.
- **A hipótese do 1:1.** Print pode ser o *melhor* caso do LSB, não o pior: print é PNG sem
  perda, e servindo a imagem casada com o `devicePixelRatio` a captura sai pixel-exata.
  Quebra com zoom, escala fracionária, celular e recorte. **Teste de bancada barato e ainda
  não feito** — fecharia a linha "print" do §3.4.
- **Bloquear print: descartado.** Não existe API no navegador; só app nativo
  (`SetWindowDisplayAffinity`, ScreenCaptureKit) e nem isso vence o celular apontado pra tela.
  O motivo forte não é técnico: uma tela anti-print **anuncia** que há proteção, e ensina o
  destinatário a procurar o selo invisível. Destrói a defesa da qual a esteganografia depende,
  e contradiz `PRODUCT.md` §13 ("não é DRM").
- **Reframe: "não quero proibir, quero ser pago".** Muda o desfecho de `/verificar/:id` de
  página de prova para **balcão de licenciamento** ("esse uso não está licenciado — licenciar
  custa R$ X"). Consequência: a barra de robustez cai muito, porque conversa comercial precisa
  de plausibilidade, não da certeza que um laudo pericial exigiria.

### 3.6 Pendências de site

`pendencias.md` — checklist de SEO e conteúdo (sitemap, robots, meta, 404, analytics). Nada
foi feito.

---

## 4. Mapa dos documentos

| Arquivo | O que responde |
|---|---|
| **`ESTADO.md`** | **você está aqui — o que está congelado e onde retomar** |
| `PRODUCT.md` | o quê e o porquê: problema, ICP, modelo de verificação, escopo do v1, roadmap |
| `PLANOS.md` | os três planos, com o status real de cada item |
| `DESIGN.md` | linguagem visual e de interface |
| `HANDOFF.md` | continuidade técnica e histórico |
| `docs/00-plano.md` | ordem de construção do motor de verdade |
| `docs/01-bancada.md` | protocolo de medição (especificado, não construído) |
| `docs/02-motor-v2.md` | especificação do motor robusto |
| `docs/03-resultados.md` | onde os números vivem — hoje quase vazio, de propósito |
| `docs/04-decisoes.md` | D1 e D2, fechadas e não implementadas |
| `pesquisa/*` | reposicionamento do ICP, roteiro de entrevista, concorrência, certificado |
