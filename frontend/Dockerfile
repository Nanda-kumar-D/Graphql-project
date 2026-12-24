# Stage 1: Build React application
FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

ARG VITE_GRAPHQL_URL=http://localhost:4000/
ENV VITE_GRAPHQL_URL=$VITE_GRAPHQL_URL

RUN npm run build


# Stage 2: Serve application using Nginx
FROM nginx:alpine AS production

COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]