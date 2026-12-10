# syntax=docker/dockerfile:1
ARG NODE_VERSION=24

FROM node:${NODE_VERSION}-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# --- dev: Vite z hot reload, kod montowany z hosta (compose.yaml) ---
FROM deps AS dev
EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]

# --- build statyczny ---
FROM deps AS build
# Zmienne Vite są wkompilowywane w bundle w czasie budowania.
ARG VITE_API_URL=/api
ARG VITE_APP_NAME=polishchowchow
ENV VITE_API_URL=${VITE_API_URL} VITE_APP_NAME=${VITE_APP_NAME}
COPY . .
RUN npm run build

# --- produkcja: nginx serwuje SPA i proxy /api → server ---
FROM nginx:1.29-alpine AS prod
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY nginx-security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --retries=3 CMD wget -qO- http://127.0.0.1/healthz >/dev/null || exit 1
