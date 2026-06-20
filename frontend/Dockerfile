FROM node:20-alpine AS build
WORKDIR /app

# Vite inlines VITE_* vars at build time, so the API base must be a build arg.
# Empty default → app uses relative "/api" (proxied by nginx). See docker-compose.yml.
ARG VITE_API_BASE_URL=""
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

COPY package.json package-lock.json* ./
RUN npm ci --silent || npm install
COPY . .
RUN npm run build

FROM nginx:stable-alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
