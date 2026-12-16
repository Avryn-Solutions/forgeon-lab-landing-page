# Identidade da ForgeonLab na web

A abertura segue a [apresentação dos mascotes](https://www.instagram.com/forgeonlab/p/DeFAiKYIegq/) e a [campanha de Dia das Crianças](https://www.instagram.com/forgeonlab/p/DeZsmiSoLKL/). As duas publicações combinam títulos arredondados em dois tons, fundo lilás claro, estrelas e pequenos traços de ênfase. O site usa as ilustrações originais de `public/characters`. Nenhuma imagem depende do Instagram para carregar.

## Tipografia e cores

Use Lilita One nos títulos e na assinatura ForgeonLab, sempre com o nome junto. Use Nunito nos textos, controles e formulários. O build serve os arquivos WOFF2 de alfabeto latino a partir do próprio domínio. As licenças ficam em `public/licenses`.

| Papel | Cor | Uso |
| --- | --- | --- |
| Roxo Forgeon | #7B4DFF | Início do gradiente de marca e foco |
| Lilás Forgeon | #9F7BFF | Fim do gradiente de marca |
| Lilás suave | #CBA6FF | Detalhes em fundo escuro |
| Roxo escuro | #6819CE | Links, controles e títulos |
| Lilás quase branco | #F7F2FF | Fundos e formulários |
| Tinta | #240C43 | Texto principal |
| Dourado | #FFBF1A | Estrelas e sublinhado ilustrado |

![Paleta roxa da ForgeonLab](./paleta.svg)

O gradiente de marca original está em `--forgeon-gradient`. Para botões com texto branco, use o gradiente mais escuro de `--action`. As variáveis estão em `src/styles.scss`.

## Movimento

A abertura exibe Guaru, Disquete e Pingy. Os três chegam em sequência durante a abertura do portal. A última entrada termina em cerca de 1,4 segundo. O brilho da varinha e as estrelas acompanham os gestos dos personagens. No computador, as camadas se deslocam com o mouse.

Os controles ao lado da cena permitem pausar, retomar e repetir a chegada. O navegador mantém a cena montada, sem movimento e sem esses controles, quando a pessoa prefere movimento reduzido. O catálogo usa uma entrada curta durante a rolagem nos navegadores compatíveis. A galeria de pets aceita as setas do teclado nos controles e nas miniaturas e preserva os controles nativos do vídeo.

## Produtos

As peças produzidas usam as [fotos e o vídeo fornecidos pela marca](../conteudo/midia-pets.md). Mantenha a identificação de conceito nas imagens de estudo. Materiais, dimensões, acabamento, prazo e preço definitivos dependem de confirmação da equipe.
