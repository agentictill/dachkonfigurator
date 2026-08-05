#!/bin/sh
# Baut die Seite und schiebt sie auf den gh-pages-Branch.
# Aufruf: npm run deploy
set -e

REPO=$(cd "$(dirname "$0")/.." && pwd)
REMOTE=$(git -C "$REPO" remote get-url origin)

cd "$REPO"
npm run build

TMP=$(mktemp -d)
cp -R dist/. "$TMP"
touch "$TMP/.nojekyll" # verhindert, dass GitHub die Dateien durch Jekyll schickt

cd "$TMP"
git init -q -b gh-pages
git add -A
git -c user.name="$(git -C "$REPO" config user.name || echo deploy)" \
    -c user.email="$(git -C "$REPO" config user.email || echo deploy@local)" \
    commit -qm "Deploy $(date -u +%Y-%m-%dT%H:%M:%SZ)"
git push -q -f "$REMOTE" gh-pages

rm -rf "$TMP"
echo "Deployed -> $(echo "$REMOTE" | sed -E 's#(https://|git@)github.com[:/]([^/]+)/(.+)\.git#https://\2.github.io/\3/#')"
