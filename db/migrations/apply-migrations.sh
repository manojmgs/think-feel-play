#!/usr/bin/env bash
set -euo pipefail

CONTAINER_NAME="${CONTAINER_NAME:-pequemente-db}"
DATABASE="${DATABASE:-pequemente}"
ROOT_PASSWORD="${ROOT_PASSWORD:-pequemente_root_2026}"

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

mapfile -t MIGRATIONS < <(ls -1 "${HERE}"/*.sql 2>/dev/null | sort)

if [[ ${#MIGRATIONS[@]} -eq 0 ]]; then
  echo "No .sql migrations found in ${HERE}" >&2
  exit 0
fi

echo "Applying ${#MIGRATIONS[@]} migrations to container '${CONTAINER_NAME}', db '${DATABASE}'..."

for m in "${MIGRATIONS[@]}"; do
  echo
  echo "==> $(basename "$m")"
  cat "$m" | docker exec -i "$CONTAINER_NAME" sh -c "MYSQL_PWD='${ROOT_PASSWORD}' mariadb -uroot '${DATABASE}'"
done

echo
echo "All migrations applied."
