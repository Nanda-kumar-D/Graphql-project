# Stage 1: Build TypeScript application
FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY tsconfig.json ./
COPY schema.graphql ./
COPY src ./src

RUN npm run build


# Stage 2: Production image
FROM node:22-alpine AS production

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=4000

COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/schema.graphql ./schema.graphql

EXPOSE 4000

COPY rds-ca-bundle.pem /app/rds-ca-bundle.pem
ENV NODE_EXTRA_CA_CERTS=/app/rds-ca-bundle.pem
USER node

CMD ["node", "dist/index.js"]