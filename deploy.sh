#!/usr/bin/env bash
# Usage: ./deploy.sh ["commit message"]
# Stamps the date, builds the finished page from src/ (build/build.mjs), commits, pushes.
# Edit src/ and build/template.html only; index.html, dist/, llms.txt and sitemap.xml are built.
set -euo pipefail

cd "$(dirname "$0")"

# Stamp the current month/year into data.js so the "Updated" line stays current
stamp=$(date "+%B %Y")
sed -i '' "s|updated: \"[^\"]*\"|updated: \"${stamp}\"|" src/data.js
echo "Stamped updated: ${stamp}"

# Build (a fresh clone installs the build tools first). A build error stops the deploy.
[ -d node_modules ] || npm ci --no-fund --no-audit --silent
node build/build.mjs

if [ -z "$(git status --porcelain)" ]; then
  echo "No changes to deploy."
  exit 0
fi

git add -A
git commit -m "${1:-Update site}"
git push origin main
echo "Pushed. Site rebuilds in ~1 min: https://iggyzhao.github.io/"
