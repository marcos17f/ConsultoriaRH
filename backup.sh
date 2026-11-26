#!/usr/bin/env bash
# Backup diário do banco (rodar no servidor, na raiz do repositório).
# Agendar no cron às 3h:  0 3 * * * cd /caminho && ./backup.sh >> backups/backup.log 2>&1
# Restaurar:              gunzip -c backups/consultoria-AAAA-MM-DD.sql.gz | docker compose exec -T postgres psql -U consultoria -d consultoria
set -euo pipefail

PASTA="${BACKUP_PASTA:-backups}"
DIAS="${BACKUP_DIAS:-30}"
mkdir -p "$PASTA"
ARQUIVO="$PASTA/consultoria-$(date +%F).sql.gz"
TMP="$ARQUIVO.tmp"
trap 'rm -f "$TMP"' ERR EXIT

docker compose exec -T postgres pg_dump -U consultoria -d consultoria --clean --if-exists | gzip > "$TMP"
if [ ! -s "$TMP" ]; then
  echo "$(date '+%F %T') ERRO: backup vazio, mantendo arquivos anteriores" >&2
  exit 1
fi
mv "$TMP" "$ARQUIVO"
chmod 600 "$ARQUIVO"   # contém dados pessoais de leads
trap - ERR EXIT

find "$PASTA" -name 'consultoria-*.sql.gz' -mtime +"$DIAS" -delete
echo "$(date '+%F %T') backup ok: $ARQUIVO"
