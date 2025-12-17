# Multi-stage build: build frontend, then package backend to serve it

# Stage 1: Build frontend
FROM node:20-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/. .
RUN npm run build

# Stage 2: Build backend runtime
FROM node:20-alpine AS backend-runtime
WORKDIR /app/backend
COPY backend/package*.json ./
RUN npm install --omit=dev
COPY backend/. .

# Copy built frontend into backend public/app
COPY --from=frontend-build /app/frontend/dist /app/backend/public/app

ENV NODE_ENV=production
ENV PORT=3000
ENV APP_URL=https://webappdevfinal.napkinberner.com
EXPOSE 3000

CMD ["node", "lib/server.js"]
