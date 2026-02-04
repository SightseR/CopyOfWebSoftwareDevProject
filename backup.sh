#!/bin/bash
# Automated PostgreSQL backup for stage_stack-db-1
# Runs every 12 hours via cron

BACKUP_DIR="/home/kasun/db_backups"
CONTAINER="stage_stack-db-1"
USER="postgres"
DB="webcodex"
LOGFILE="/home/kasun/backup.log"

mkdir -p "$BACKUP_DIR"

FILENAME="$BACKUP_DIR/backup_$(date +%F_%H-%M).sql"

# Check if container is running
if ! docker ps --format '{{.Names}}' | grep -q "$CONTAINER"; then
  echo "$(date): ❌ Container $CONTAINER not running" >> "$LOGFILE"
  exit 1
fi

# Perform the dump
docker exec -t $CONTAINER pg_dump -U $USER -d $DB > "$FILENAME"

# Keep only the last 10 backups
ls -t "$BACKUP_DIR"/backup_*.sql | tail -n +11 | xargs -r rm --

echo "$(date): ✅ Backup created at $FILENAME" >> "$LOGFILE"
