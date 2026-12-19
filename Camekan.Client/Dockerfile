FROM node:22 AS build
WORKDIR /src
COPY Camekan.Client/package*.json ./
RUN npm ci
COPY Camekan.Client/ .
RUN npm run build

FROM nginx:alpine
COPY --from=build /src/dist/Camekan/browser /usr/share/nginx/html


COPY Camekan.Client/nginx.conf /etc/nginx/conf.d/default.conf
