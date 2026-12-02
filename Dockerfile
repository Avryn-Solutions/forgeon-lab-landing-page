FROM node:24-bookworm-slim AS build
WORKDIR /site
RUN npm install --global pnpm@11.19.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN SITE_URL=https://forgeonlab.com.br pnpm build

FROM nginx:stable-alpine
COPY --from=build /site/dist/forgeonlab/browser/ /usr/share/nginx/html/
RUN sed -i '/location \/ {/a\        try_files $uri $uri/ /index.html;' /etc/nginx/conf.d/default.conf
