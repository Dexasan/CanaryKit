FROM node:24-alpine
WORKDIR /app
COPY . .
EXPOSE 4400
USER node
CMD ["node","--experimental-strip-types","src/server.ts"]
