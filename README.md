# ForgeonLab

Site oficial da ForgeonLab em Angular 21, TypeScript, componentes standalone e Signals. Catálogo com fotos reais de pets e conceitos nas demais categorias, portfólio das peças Vida Loka e Boomer, carrinho local e pedidos por WhatsApp. Leia [PLANEJAMENTO.md](./PLANEJAMENTO.md) para o escopo e as decisões de conteúdo e [Identidade visual](./docs/identidade-visual/README.md) para a paleta da marca.

## Rodar localmente

Requer uma versão de Node.js compatível com Angular 21 (20.19+, 22.12+ ou 24.x) e pnpm 11.19.0. O ambiente usado na criação tem Node 24.12; por isso foi usada a linha Angular 21, compatível com essa versão.

```bash
pnpm install
pnpm start
```

Acesse `http://localhost:4200`. Para gerar a versão estática, use `pnpm build`. Os arquivos saem em `dist/forgeonlab/browser`.

## Conteúdo antes de publicar

- Substituir as imagens conceituais restantes em `public/products/` por fotos autorizadas de produtos reais.
- Confirmar nomes, preços, prazos e opções em `src/app/data/products.ts`.
- Acrescentar novos projetos ao portfólio com fotos reais e descrições confirmadas pela marca.

## Publicação e busca

O domínio oficial é [forgeonlab.com.br](https://forgeonlab.com.br/). O webhook do GitHub aciona o Coolify em pushes na `main`. A Vercel tem uma publicação separada. O proxy do domínio redireciona `www` para HTTPS sem `www`. O Nginx do contêiner serve o HTML pré-renderizado, redireciona os caminhos antigos e responde 404 para URLs inexistentes.

Os títulos e descrições ficam em `src/app/app.routes.ts` e no catálogo. O build gera o [sitemap](https://forgeonlab.com.br/sitemap.xml) a partir das rotas pré-renderizadas e o referencia no `robots.txt`. O carrinho é pessoal e fica fora da busca. Preserve o arquivo de verificação do Search Console em `public/`.

Depois de `pnpm build`, rode `pnpm check:seo` para verificar o HTML sem JavaScript, links internos, títulos, URLs canônicas, indexação, sitemap, imagens e dados da organização. Ao publicar, confira o domínio oficial e inspecione as páginas modificadas no Search Console.

## Arquitetura

`CatalogService` isola os dados locais da interface. `CartService` usa Signals e persiste na chave `forgeonlab_cart` do `localStorage`. `WhatsAppService` monta os links do pedido e do orçamento, sem backend e sem upload automático. Para trocar o catálogo por uma API no futuro, substitua a implementação do serviço e adapte o carregamento de dados.
