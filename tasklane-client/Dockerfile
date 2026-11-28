FROM node:26-alpine
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci && sha256sum package.json package-lock.json > node_modules/.manifest-checksums

COPY . .
EXPOSE 5173
CMD ["npm", "run", "dev"]
