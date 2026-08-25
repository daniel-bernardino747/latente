# Latente

Protótipo de mercado + demonstração técnica de **marca d'água forense invisível** para fotógrafos.

Sela cada entrega de foto com uma assinatura invisível e única (esteganografia LSB
redundante, só metadados de entrega — nunca código). A imagem sai visualmente idêntica;
se reaparecer sem autorização, a própria imagem revela cliente, canal, licença e data.

- **Arquivo único**, offline, client-side. Nada sobe pra servidor.
- Landing page (proposta de valor + planos) **e** demo funcional (Selar / Rastrear) na mesma página.
- Cripto/estego honestos: FAQ documenta que LSB resiste a recorte/edições leves mas
  degrada sob recompressão JPEG pesada — a versão robusta (domínio de frequência) é o roadmap.

## Rodar
Abra `index.html` no navegador.

## Nicho
Autoria e rastreabilidade de uso autorizado — casamento/retrato, banco de imagens,
fotojornalismo, agência. Nasceu do estudo em `../stego-chat`.
