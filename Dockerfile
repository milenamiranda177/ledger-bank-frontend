# ================================
# Etapa 1: construcción
# ================================
FROM node:20-alpine AS build
WORKDIR /app

# Copia package.json primero para cachear dependencias
COPY package*.json ./
RUN npm install

# Copia el resto y compila
COPY . .
RUN npm run build

# ================================
# Etapa 2: servidor Nginx
# ================================
FROM nginx:alpine
WORKDIR /usr/share/nginx/html

# Limpia el html por defecto de Nginx
RUN rm -rf ./*

# Copia el build de Angular
COPY --from=build /app/dist/ledger-bank/browser .

# Configuración de Nginx para Angular
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
