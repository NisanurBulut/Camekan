FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build

WORKDIR /src 

COPY Camekan.API/*.csproj Camekan.API/
COPY Camekan.DataAccess/*.csproj Camekan.DataAccess/
COPY Camekan.DataTransferObject/*.csproj Camekan.DataTransferObject/
COPY Camekan.Entities/*.csproj Camekan.Entities/
COPY Camekan.Util/*.csproj Camekan.Util/

RUN dotnet restore Camekan.API/Camekan.API.csproj

COPY . .

RUN dotnet publish Camekan.API/Camekan.API.csproj -c Release -o /app


FROM mcr.microsoft.com/dotnet/aspnet:10.0

WORKDIR /app

COPY --from=build app .

ENTRYPOINT [ "dotnet", "Camekan.API.dll" ]

