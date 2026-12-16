import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { CatalogService } from './core/services/catalog.service';

export const routes: Routes = [
  {
    path: '',
    title: 'Impressão 3D personalizada em São Paulo | ForgeonLab',
    data: {
      description:
        'Chaveiros, miniaturas de pets e brindes em 3D feitos sob encomenda. Envie uma foto, um desenho ou um arquivo. De São Paulo para todo o Brasil.',
    },
    loadComponent: () => import('./features/home/home').then((m) => m.Home),
  },
  {
    path: 'impressao-3d',
    title: 'Como encomendar uma impressão 3D | Guia da ForgeonLab',
    data: {
      description:
        'Saiba como pedir uma peça impressa em 3D com uma foto, um desenho ou um arquivo STL. Veja exemplos e o que influencia o orçamento.',
    },
    loadComponent: () => import('./features/printing/printing').then((m) => m.Printing),
  },
  {
    path: 'loja',
    title: 'Chaveiros, miniaturas e presentes em 3D | Loja ForgeonLab',
    data: {
      description:
        'Explore o catálogo de peças personalizadas em 3D. Compare modelos, escolha cores e tamanhos e monte seu pedido pelo WhatsApp.',
    },
    loadComponent: () => import('./features/shop/shop').then((m) => m.Shop),
  },
  {
    path: 'produto/:slug',
    title: (route) => {
      const product = inject(CatalogService).getProductBySlug(route.paramMap.get('slug') ?? '');
      return (product?.name ?? 'Peça não encontrada') + ' | ForgeonLab';
    },
    loadComponent: () => import('./features/product/product').then((m) => m.Product),
  },
  {
    path: 'carrinho',
    title: 'Carrinho | ForgeonLab',
    data: {
      noindex: true,
      description: 'Revise suas peças antes de enviar seu pedido para a ForgeonLab pelo WhatsApp.',
    },
    loadComponent: () => import('./features/cart/cart').then((m) => m.Cart),
  },
  {
    path: 'orcamento',
    title: 'Orçamento de impressão 3D sob encomenda | ForgeonLab',
    data: {
      description:
        'Peça um orçamento de impressão 3D pelo WhatsApp. Descreva o projeto e a quantidade, com ou sem arquivo pronto. Entregamos em todo o Brasil.',
    },
    loadComponent: () => import('./features/quote/quote').then((m) => m.Quote),
  },
  {
    path: 'portfolio',
    title: 'Miniaturas de pets em 3D | Portfólio da ForgeonLab',
    data: {
      description:
        'Conheça Vida Loka e Boomer, duas miniaturas de cachorro feitas pela ForgeonLab. Veja as fotos e o vídeo das peças com bases personalizadas.',
    },
    loadComponent: () => import('./features/portfolio/portfolio').then((m) => m.Portfolio),
  },
  {
    path: 'sobre',
    title: 'Sobre a ForgeonLab | Estúdio de impressão 3D',
    data: {
      description:
        'Conheça o trabalho da ForgeonLab, da escolha dos detalhes com você à produção e ao envio de peças personalizadas de São Paulo para todo o Brasil.',
    },
    loadComponent: () => import('./features/about/about').then((m) => m.About),
  },
  { path: '**', redirectTo: '' },
];
