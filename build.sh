#!/usr/bin/env bash
# Genera premium-fashion-shopify-theme.zip con los archivos del tema en la raíz del ZIP.
set -euo pipefail
cd "$(dirname "$0")"
OUT="premium-fashion-shopify-theme.zip"
rm -f "$OUT"
zip -r -X "$OUT" assets config layout locales sections snippets templates \
  -x '*.DS_Store' '*/.git*' '*~' >/dev/null
echo "Creado: $OUT ($(du -h "$OUT" | cut -f1))"
unzip -l "$OUT" | tail -1
