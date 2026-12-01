
# Exporta o esquema do PostgreSQL para o formato JSON do ChartDB

$ErrorActionPreference = "Stop"

Write-Host "Exportando esquema do banco para o ChartDB..."

Get-Content .\chartdb_query.sql -Raw |
    docker compose `
        --env-file ../../.env `
        -f ../../infrastructure/docker-compose.yml `
        exec -T postgres psql `
            -U sistema_dev `
            -d sistema_advocacia `
            -X -A -t |
    Set-Content .\chartdb_result.json -Encoding utf8

if ($LASTEXITCODE -ne 0) {
    throw "Erro ao exportar o esquema do banco."
}

Write-Host "Exportação concluída: chartdb_result.json"
