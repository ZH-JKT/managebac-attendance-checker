#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

VERSION=$(python3 -c 'import json; print(json.load(open("manifest.json"))["version"])')
OUT_DIR="dist"
OUT_FILE="${OUT_DIR}/managebac-attendance-checker-v${VERSION}.zip"

mkdir -p "${OUT_DIR}"
rm -f "${OUT_FILE}"

zip -r "${OUT_FILE}" \
  manifest.json \
  background.js \
  i18n.js \
  teacher_map.js \
  scanner.js \
  dashboard.html \
  dashboard.css \
  dashboard.js \
  locales \
  _locales \
  icons/icon16.png \
  icons/icon48.png \
  icons/icon128.png

echo "Built release package: ${OUT_FILE}"
