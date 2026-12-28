FROM node:24-bookworm-slim AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY index.html vite.config.js ./
COPY public/ ./public/
COPY src/ ./src/

# Vite memasukkan URL API ke bundel saat build.
ARG VITE_API_URL=/api
ARG VITE_PUBLIC_CACHE=1
RUN npm run build

FROM nginx:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/ /usr/share/nginx/html/
RUN nginx -t

EXPOSE 80
