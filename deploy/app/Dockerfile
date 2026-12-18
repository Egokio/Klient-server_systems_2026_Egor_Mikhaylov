FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts
COPY server.js ./
RUN npm run build

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production CONTAINER=yes
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/main.cjs ./main.cjs
USER node
EXPOSE 31515
CMD ["node", "main.cjs"]
