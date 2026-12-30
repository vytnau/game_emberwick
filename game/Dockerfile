# Build context is the repository root (see docker-compose.yml), so that VERSION is available.
FROM node:22-slim AS build
WORKDIR /app/game
COPY game/package.json game/package-lock.json ./
RUN npm ci
COPY VERSION /app/VERSION
COPY game/ ./
ARG GIT_COMMIT=unknown
ENV GIT_COMMIT=$GIT_COMMIT
RUN npm run build

# the tests need a browser; the image version must match the playwright package
FROM mcr.microsoft.com/playwright:v1.63.0-noble AS test
WORKDIR /app/game
COPY --from=build /app /app
COPY docker-compose.yml .env.example /app/
ARG GIT_COMMIT=unknown
ENV GIT_COMMIT=$GIT_COMMIT
CMD ["npm", "test"]

FROM node:22-slim AS run
WORKDIR /app/game
COPY game/package.json game/package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/game/server ./server
COPY --from=build /app/game/shared ./shared
COPY --from=build /app/game/content ./content
COPY --from=build /app/game/dist ./dist
COPY --from=build /app/game/voice ./voice
RUN mkdir -p data && chown node:node data
USER node
ENV PORT=8080
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/version').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server/index.js"]
