FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build

WORKDIR /src 

COPY . .

RUN dotnet publish Camekan.API/Camekan.WebAPI.csproj -c Release -o /app


FROM mcr.microsoft.com/dotnet/aspnet:10.0

WORKDIR /app

COPY --from=build app .

ENTRYPOINT [ "dotnet", "Camekan.WebAPI.dll" ]

