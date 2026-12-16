import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { CatalogService } from './core/services/catalog.service';

export const routes: Routes = [
  {
    path: '',
    title: 'Impressão 3D personalizada em Jandira, SP | ForgeonLab',
    data: {
      description:
        'Chaveiros, miniaturas de pets e brindes em 3D sob encomenda. Produção em Jandira, SP, atendimento online e envio para todo o Brasil.',
    },
    loadComponent: () => import('./features/home/home').then((m) => m.Home),
  },
  {
    path: 'impressao-3d',
    title: 'Impressão 3D – como funciona, preços e exemplos | ForgeonLab',
    data: {
      description:
        'Veja um chaveiro ganhar forma camada por camada. Calcule o preço de chaveiros e miniaturas por quantidade e saiba como pedir uma impressão 3D.',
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
    title: 'Miniaturas de pets e chaveiros em 3D | Portfólio da ForgeonLab',
    data: {
      description:
        'Veja as miniaturas de Vida Loka e Boomer e descubra como os mascotes de quatro equipes viraram chaveiros personalizados em 3D.',
    },
    loadComponent: () => import('./features/portfolio/portfolio').then((m) => m.Portfolio),
  },
  {
    path: 'sobre',
    title: 'Sobre a ForgeonLab | Estúdio de impressão 3D',
    data: {
      description:
        'Conheça a ForgeonLab, estúdio de modelagem e impressão 3D em Jandira, na Grande São Paulo. Atendemos online e enviamos para todo o Brasil.',
    },
    loadComponent: () => import('./features/about/about').then((m) => m.About),
  },
  { path: '**', redirectTo: '' },
];
