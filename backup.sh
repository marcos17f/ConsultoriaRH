#!/usr/bin/env bash
# Backup diário do banco e dos arquivos (uploads + currículos privados), rodar na raiz do repositório.
# Agendar no cron às 3h:  0 3 * * * cd /caminho && ./backup.sh >> backups/backup.log 2>&1
# Restaurar banco:        gunzip -c backups/consultoria-AAAA-MM-DD.sql.gz | docker compose exec -T postgres psql -U "$DB_USER" -d "$DB_NAME"
set -euo pipefail

if [ -f .env ]; then
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
fi

DB_USER="${DB_USER:-consultoria}"
DB_NAME="${DB_NAME:-consultoria}"
PASTA="${BACKUP_PASTA:-backups}"
DIAS="${BACKUP_DIAS:-30}"
DATA="$(date +%F)"

mkdir -p "$PASTA"
ARQUIVO="$PASTA/consultoria-$DATA.sql.gz"
ARQ_MIDIA="$PASTA/consultoria-arquivos-$DATA.tar.gz"
TMP="$ARQUIVO.tmp"
TMP_MIDIA="$ARQ_MIDIA.tmp"
trap 'rm -f "$TMP" "$TMP_MIDIA"' ERR EXIT

docker compose exec -T postgres pg_dump -U "$DB_USER" -d "$DB_NAME" --clean --if-exists | gzip > "$TMP"
if [ ! -s "$TMP" ]; then
  echo "$(date '+%F %T') ERRO: backup do banco vazio, mantendo arquivos anteriores" >&2
  exit 1
fi
mv "$TMP" "$ARQUIVO"
chmod 600 "$ARQUIVO"   # contém dados pessoais de leads e candidatos

# Backup de imagens públicas e currículos privados (LGPD)
docker compose exec -T api tar -czf - -C /app uploads private > "$TMP_MIDIA"
if [ ! -s "$TMP_MIDIA" ]; then
  echo "$(date '+%F %T') ERRO: backup de arquivos vazio, mantendo arquivos anteriores" >&2
  exit 1
fi
mv "$TMP_MIDIA" "$ARQ_MIDIA"
chmod 600 "$ARQ_MIDIA"
trap - ERR EXIT

find "$PASTA" -name 'consultoria-*.sql.gz' -mtime +"$DIAS" -delete
find "$PASTA" -name 'consultoria-arquivos-*.tar.gz' -mtime +"$DIAS" -delete
echo "$(date '+%F %T') backup ok: $ARQUIVO e $ARQ_MIDIA"
