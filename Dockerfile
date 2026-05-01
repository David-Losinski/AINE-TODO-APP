# Build stage
FROM node:20.14.0-alpine3.19 AS builder
WORKDIR /usr/src/app

ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev --no-audit --no-fund

COPY . .
RUN chown -R node:node /usr/src/app

# Runtime stage
FROM node:20.14.0-alpine3.19 AS runtime
WORKDIR /usr/src/app

COPY --from=builder /usr/src/app .

USER node
ENV NODE_ENV=production
EXPOSE 3000
CMD ["node", "server.js"]
