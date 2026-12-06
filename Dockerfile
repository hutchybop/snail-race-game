# syntax=docker/dockerfile:1.7

ARG NODE_VERSION=24.22.1
FROM node:${NODE_VERSION}-bookworm-slim AS runtime

ARG NPM_VERSION=11.19.1

ENV NODE_ENV=production

RUN npm install -g "npm@${NPM_VERSION}"

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY --chown=node:node . .

EXPOSE 3010

HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=5 \
  CMD node -e "fetch('http://127.0.0.1:3010/health').then((res)=>process.exit(res.ok?0:1)).catch(()=>process.exit(1));"

USER node

CMD ["npm", "start"]
