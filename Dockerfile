# Stage 1: Build React + Vite frontend
FROM node:22-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Stage 2: Production Node.js + Express runtime serving API & built SPA
FROM node:22-alpine AS runtime
WORKDIR /app/backend
ENV NODE_ENV=production
ENV PORT=5000

COPY backend/package*.json ./
RUN apk upgrade --no-cache \
 && npm ci --omit=dev \
 && npm cache clean --force \
 && rm -rf /usr/local/lib/node_modules/npm \
           /usr/local/lib/node_modules/corepack \
           /usr/local/bin/npm \
           /usr/local/bin/npx \
           /usr/local/bin/corepack \
           /opt/yarn* \
           /usr/local/bin/yarn \
           /usr/local/bin/yarnpkg \
           /root/.npm

COPY backend/src ./src
COPY --from=frontend-builder /app/frontend/dist /app/frontend/dist

ENV FRONTEND_DIST_PATH=/app/frontend/dist

RUN addgroup -S skillbridge && adduser -S skillbridge -G skillbridge
USER skillbridge

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://127.0.0.1:5000/api/health || exit 1

CMD ["node", "src/server.js"]
