# syntax=docker/dockerfile:1
ARG NODE_VERSION=24

# --- zależności (wspólne dla dev i build) ---
FROM node:${NODE_VERSION}-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# --- dev: hot reload, kod montowany z hosta (compose.yaml) ---
FROM deps AS dev
ENV NODE_ENV=development
CMD ["npm", "run", "start:dev"]

# --- build ---
FROM deps AS build
COPY . .
RUN npm run build && npm prune --omit=dev

# --- produkcja ---
FROM node:${NODE_VERSION}-alpine AS prod
ARG GIT_SHA=unknown
ENV NODE_ENV=production \
    PORT=3000 \
    GIT_SHA=${GIT_SHA}
WORKDIR /app
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
COPY --chown=node:node package.json ./
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "dist/main.js"]
