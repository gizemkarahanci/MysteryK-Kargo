FROM node:24-alpine AS web
WORKDIR /kaynak/web
COPY web/package.json web/package-lock.json ./
RUN npm ci
COPY web/ ./
COPY ornek-veri/ ../ornek-veri/
RUN npm run build

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS api
WORKDIR /kaynak
COPY api/MysteryKargo.Api.csproj api/
RUN dotnet restore api/MysteryKargo.Api.csproj
COPY api/ api/
COPY ornek-veri/ ornek-veri/
RUN dotnet publish api/MysteryKargo.Api.csproj -c Release -o /cikti --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /uygulama
COPY --from=api /cikti .
COPY --from=web /kaynak/web/dist wwwroot
USER $APP_UID
ENTRYPOINT ["dotnet", "MysteryKargo.Api.dll"]
