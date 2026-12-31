#!/bin/sh
# Собирает сайт так же, как на GitHub, в папку $1: проверять нужно то, что увидит телефон.
set -e; rm -rf "$1"; mkdir -p "$1"; S=$(mktemp); python3 - "$S" <<'P'
import sys,re
s=open('.github/workflows/site.yml').read();a=s.index('mkdir site');b=s.index('git init -q -b gh-pages')
open(sys.argv[1],'w').write(re.sub(r'(?m)^ {10}','',s[a:b].replace('(cd .. && python3 tools/tower.py site)','')))
P
T=$(mktemp -d); cp -r . "$T/r"; (cd "$T/r"; rm -rf .git; mkdir -p vendor; GITHUB_SHA=abcdef1234567 sh -e "$S"); cp -r "$T/r/site/." "$1/"; rm -rf "$T" "$S"
