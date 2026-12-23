# Altec NOC — web build for Portainer
# Serves the Svelte frontend and the dashboard.yaml config service.
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
COPY server ./server
ENV CONFIG_DIR=/config
ENV STATIC_DIR=/app/dist
ENV PORT=80
EXPOSE 80
CMD ["node", "server/config-server.mjs"]
