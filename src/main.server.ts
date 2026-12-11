import { mergeApplicationConfig } from '@angular/core';
import { BootstrapContext, bootstrapApplication } from '@angular/platform-browser';
import { PrerenderFallback, RenderMode, provideServerRendering, withRoutes } from '@angular/ssr';
import { App } from './app/app';
import { appConfig } from './app/app.config';
import { products } from './app/data/products';

const config = mergeApplicationConfig(appConfig, {
  providers: [provideServerRendering(withRoutes([
    {
      path: 'produto/:slug',
      renderMode: RenderMode.Prerender,
      fallback: PrerenderFallback.None,
      async getPrerenderParams() {
        return products.filter(product => product.active).map(({ slug }) => ({ slug }));
      },
    },
    { path: '**', renderMode: RenderMode.Prerender },
  ]))],
});

export default (context: BootstrapContext) => bootstrapApplication(App, config, context);
