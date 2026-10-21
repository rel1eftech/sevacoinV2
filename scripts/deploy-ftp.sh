#!/usr/bin/env bash
# Uploads the public website files to the host over FTP (FTPS when the server supports it).
# Only what the site needs is sent: no docs/, scripts/, coin/, .git or markdown files.
#
# Credentials come from environment variables, never from this file:
#   FTP_HOST   e.g. ftp.sevacoin.com
#   FTP_USER   the FTP or cPanel username
#   FTP_PASS   the password
#   FTP_DIR    the web root on the server, e.g. public_html   (default: public_html)
#
# Usage (Git Bash, from the repo root):
#   FTP_HOST=ftp.sevacoin.com FTP_USER=me FTP_PASS='secret' bash scripts/deploy-ftp.sh            # upload
#   bash scripts/deploy-ftp.sh --dry-run                                                          # list only
set -euo pipefail
cd "$(dirname "$0")/.."

DRY=0; [ "${1:-}" = "--dry-run" ] && DRY=1
ITEMS="index.html 404.html privacy.html cookies.html robots.txt sitemap.xml llms.txt llms-full.txt site.webmanifest favicon.ico .htaccess .well-known assets"

FILES=$(for i in $ITEMS; do [ -d "$i" ] && find "$i" -type f || echo "$i"; done | sort)
COUNT=$(echo "$FILES" | wc -l | tr -d ' ')

if [ "$DRY" = 1 ]; then
  echo "$FILES"; echo "-- $COUNT files would be uploaded"; exit 0
fi

: "${FTP_HOST:?set FTP_HOST}"; : "${FTP_USER:?set FTP_USER}"; : "${FTP_PASS:?set FTP_PASS}"
DIR="${FTP_DIR:-public_html}"; DIR="${DIR#/}"; DIR="${DIR%/}"

# Prefer an encrypted connection; fall back to plain FTP only if the server refuses TLS.
TLS="--ssl-reqd"
if ! curl -s --max-time 20 $TLS --user "$FTP_USER:$FTP_PASS" "ftp://$FTP_HOST/$DIR/" -l >/dev/null 2>&1; then
  if curl -s --max-time 20 --user "$FTP_USER:$FTP_PASS" "ftp://$FTP_HOST/$DIR/" -l >/dev/null 2>&1; then
    echo "warning: server does not offer FTPS, uploading over plain FTP"; TLS=""
  else
    echo "error: cannot log in to ftp://$FTP_HOST/$DIR/ (check host, user, password and folder)"; exit 1
  fi
fi

n=0; fail=0
while IFS= read -r f; do
  n=$((n+1))
  if curl -s --max-time 120 $TLS --ftp-create-dirs --user "$FTP_USER:$FTP_PASS" -T "$f" "ftp://$FTP_HOST/$DIR/$f"; then
    printf '[%3d/%s] %s\n' "$n" "$COUNT" "$f"
  else
    printf '[%3d/%s] FAILED %s\n' "$n" "$COUNT" "$f"; fail=$((fail+1))
  fi
done <<< "$FILES"

echo "-- uploaded $((COUNT-fail)) of $COUNT files to $FTP_HOST/$DIR"
[ "$fail" = 0 ] || exit 1
