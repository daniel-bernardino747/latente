# Latente

Protótipo de mercado + demonstração técnica de **marca d'água forense invisível** para fotógrafos.

Sela cada entrega de foto com uma assinatura invisível e única (esteganografia LSB
redundante, só metadados de entrega — nunca código). A imagem sai visualmente idêntica;
se reaparecer sem autorização, a própria imagem revela cliente, canal, licença e data.

- Offline, client-side. Nada sobe pra servidor.
- Landing page (proposta de valor + planos) **e** demo funcional (Selar / Rastrear) na mesma página.
- Cripto/estego honestos: FAQ documenta que LSB resiste a recorte/edições leves mas
  degrada sob recompressão JPEG pesada — a versão robusta (domínio de frequência) é o roadmap.

## Documentos

| Arquivo | O que responde |
|---|---|
| `PRODUCT.md` | o quê e o porquê: problema, ICP, modelo de verificação, escopo do MVP com conta, roadmap |
| `DESIGN.md` | linguagem visual e de interface: tokens, tipografia, componentes, movimento, voz |
| `PLANOS.md` | os três planos e o que entra em cada um |
| `HANDOFF.md` | continuidade técnica e histórico das decisões |

## Rodar

```bash
npm install
npm run dev      # dev server com HMR
npm run build    # gera dist/
npm run preview  # serve o dist/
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
public/demo.html  video-case, standalone, servido como esta
```

## Movimento

A seção dos 3 passos segue `prefers-reduced-motion` do sistema. Se o seu Windows
está com **Efeitos de animação** desligado, ela renderiza estática de propósito.
Para forçar durante o desenvolvimento, abra com `?motion=1` — fica gravado no
`localStorage`. `?motion=0` força desligado, `?motion=auto` volta a seguir o sistema.

## Nicho
Autoria e rastreabilidade de uso autorizado — casamento/retrato, banco de imagens,
fotojornalismo, agência. Nasceu do estudo em `../stego-chat`.
