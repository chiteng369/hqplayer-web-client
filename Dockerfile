FROM node:22-alpine

WORKDIR /app

COPY package.json server.js ./
COPY lib ./lib
COPY public ./public

ENV NODE_ENV=production
ENV PORT=8089
ENV BIND_HOST=0.0.0.0
ENV HQP_HOST=127.0.0.1
ENV HQP_CONTROL_PORT=4321
ENV HQP_METER_PORT=4322
ENV HQP_WEB_PORT=8088

EXPOSE 8089

USER node

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8089/ >/dev/null 2>&1 || exit 1

CMD ["node", "server.js"]
