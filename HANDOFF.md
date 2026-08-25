# Handoff — Latente (e contexto stego-chat)

_Última atualização: 2026-08-25_

Documento de continuidade: retoma o projeto do zero sem precisar reler a conversa.

---

## 1. De onde veio (contexto)

Começou como estudo de **esteganografia**. Conclusões que moldaram tudo:

- Esteganografia **esconde a existência** de uma mensagem; criptografia esconde o **conteúdo**. As duas se combinam em camadas (cifrar → depois esconder).
- Imagem com dado escondido é **passiva**: abrir não executa nada. "Roubar fotos da galeria ao baixar a imagem" **não** acontece só por esteganografia — precisa de vulnerabilidade separada ou malware já instalado.
- Para um app de troca de segredos, **web3/blockchain atrapalha** (cria registro público permanente = anti-negação-plausível). O certo é **local-first / zero-server**.
- Pesquisa /last30days (25/08/2026) apontou os nichos com comprador real: **forense / marca d'água rastreável** e **privacidade sob coação**. Ferramenta que vende hoje é **grátis, open-source, client-side, offline** (ex.: STEGO·STUDIO). Maior risco de marca = **stegomalware** (precisa se separar dele). Diferencial técnico em aberto = **robustez à recompressão de redes sociais**.

Escolhemos o nicho **forense/marca d'água** → produto **Latente**.

---

## 2. Os dois repositórios

### `~/Code/stego-chat` (estudo)
Protótipo educacional: cifra mensagem com senha (PBKDF2 + AES-256-GCM) e esconde em PNG via LSB. `app/index.html` + `docs/` (limitações, por-que-nao-web3). Base conceitual; não é o produto.

### `~/Code/latente` (PRODUTO — foco atual)
Protótipo de mercado: **marca d'água forense invisível para fotógrafos**.
- Arquivo único: `index.html` (landing + demo funcional, offline, client-side).
- Publicado como Artifact: **https://claude.ai/code/artifact/5d0548fc-2b6c-43ef-ab8d-20833fd2eca8**
  - Para atualizar o Artifact: editar `index.html` e republicar com `url` = esse link (mantém a URL).
- Git: commitado. Autor: dannk / iasquareclaude@gmail.com.

---

## 3. Como a Latente funciona (técnico)

**Motor de esteganografia** (dentro do `<script>` de `index.html`):
- Bloco de 256 bytes: magic `LT`(0x4C 0x54) + versão + tamanho(2B) + payload(JSON de entrega) + padding. = 2048 bits.
- Payload = `{t:traceID, c:cliente, ch:canal, l:licença, d:data}`.
- **Embed:** escreve os 2048 bits no LSB dos canais R/G/B (pula alpha), repetindo o bloco por toda a imagem (centenas/milhares de cópias).
- **Extract:** lê todos os LSBs, agrupa por posição (mod 2048), **voto por maioria** bit a bit → reconstrói o bloco → valida magic → parseia. Calcula % de confiança.
- **Registro (ledger):** entregas salvas em `localStorage` (`latente_ledger`). Rastreio cruza traceID com o registro.
- **Validado:** round-trip perfeito; recupera mesmo após perder 45% dos dados (voto por maioria segura).

**Demo na página:** aba Selar (sela + mostra trace ID, nº de repetições, delta ≤1 nível, botão "ver assinatura ×60") e aba Rastrear (recupera cliente/canal/licença/data + confiança). Fluxo Selar→Rastrear passa os pixels em memória (no Artifact publicado o download é bloqueado por sandbox).

**Design:** tema câmara-escura (prata-gelatina + acento oxblood-safelight), fontes Fraunces + Hanken Grotesk + IBM Plex Mono. Light + dark via tokens.

---

## 4. Decisões de posicionamento (não perder)

1. **Honestidade é o produto.** FAQ admite que o LSB resiste a recorte/edições leves mas **degrada sob JPEG pesado** (redes sociais). Isso vira confiança, não fraqueza.
2. **Separar do stegomalware.** 1ª pergunta do FAQ deixa claro: grava só metadados (texto), nunca código; tudo auditável e client-side.
3. **Privacidade por construção:** roda no navegador, nada sobe pra servidor.

---

## 4b. Modelo de verificação (virada 25/08 — importante)

O "rastreio" não é **descoberta de identidade** ("de quem é a foto?" — geralmente óbvio,
a pessoa está ali no post). O valor real é **verificação de licença**: no modelo autoral/
banco de imagens, a mesma foto é vendida pra N compradores, e a pergunta que dói é
**"esse uso é autorizado?"**.

- **O selo é por VENDA, não por foto.** Cada compra gera assinatura única (comprador + licença).
- **A verificação responde 3 estados**, cruzando com o registro automaticamente (sem abrir lista na mão):
  1. Selo de comprador ativo → **uso autorizado**.
  2. Sem selo / selo desconhecido → **nunca foi vendida** (pirataria direta).
  3. Selo do comprador Y, uso fora da licença de Y (ou Y redistribuiu) → **vazou do Y**.
- **Verificação por imagem** (subir arquivo) = grátis + demo (a ideia inicial). Funciona hoje em cópias intactas.
- **Verificação por link** (colar URL do Instagram) = só nos planos pagos. Depende de:
  (a) servidor pra buscar a imagem (navegador não puxa do IG por CORS) e
  (b) **selo robusto a recompressão** (o IG recomprime em JPEG e mata o LSB atual).
  → Estúdio = por link sob demanda; Agência = monitor automático (busca reversa).

Pergunta em aberto p/ a copy: a licença típica permite o comprador republicar (uso) ou é
pessoal/proibido republicar? Isso decide se "achou no Insta do comprador" é legítimo ou violação.

## 5. O QUE DÁ PRA FAZER EM SEGUIDA (roadmap)

**Prioridade alta — o que justifica cobrar:**
- [ ] **Robustez à recompressão** (o grande diferencial). Trocar LSB por marca em **domínio de frequência (DCT)** ou **espalhamento espectral**, para sobreviver ao JPEG do Instagram/WhatsApp. É o item do plano "Estúdio" e o problema técnico em aberto do mercado.
- [ ] **Sincronização contra recorte real.** Hoje o extract assume alinhamento de fase; um recorte arbitrário desloca a fase. Implementar busca de offset/marca de sincronismo para rastrear crops verdadeiros.

**Produto / mercado:**
- [ ] Ajustar **preços e copy** para o mercado real (fotógrafo BR); ou re-segmentar (só casamento, só banco de imagens, só agência) — cada um muda a landing.
- [ ] **Export do arquivo selado** (funciona rodando localmente; no Artifact é bloqueado por sandbox). Necessário para o fluxo real de entrega.
- [ ] **Selagem em lote** por galeria (plano Estúdio).
- [ ] **Certificado de entrega** (PDF/registro) + registro na nuvem.

**Escala (plano Agência):**
- [ ] API de selagem/varredura.
- [ ] **Busca reversa na web** (monitor que procura as fotos vazadas automaticamente).

**Validação:**
- [ ] Marketing: TikTok/YouTube tiveram ~4,3M views no tema em 30 dias — canal barato. Ângulo "olha o que dá pra esconder" converte melhor que "assine".
- [ ] Testar a proposta com fotógrafos reais antes de investir na robustez.

---

## 6. Como retomar rápido

```bash
# ver o produto
start ~/Code/latente/index.html        # ou abrir o Artifact
# ver a pesquisa de mercado salva
cat ~/Documents/Last30Days/steganography-raw-v3.md
# estudo base
start ~/Code/stego-chat/app/index.html
```

Próximo passo recomendado quando voltar: **atacar a robustez à recompressão (DCT)** — é o que transforma o protótipo num produto que se cobra.
