FROM node:24-bookworm-slim
WORKDIR /game/server
COPY server/package*.json ./
RUN npm ci --omit=dev
ENV NODE_ENV=production
COPY src/gesture-travel.js src/storm-rules.js src/sight.js src/spa.js /game/src/
COPY src/maps/ /game/src/maps/
COPY server/simulation.js server/map.js server/app.js server/schema.sql server/login.html ./
COPY index.html /game/
COPY music/ /game/music/
USER node
CMD ["node","app.js"]
