#!/bin/sh
# Zmenší skripty a styly (stejné volby jako dosavadní vydání).
set -e
cd "$(dirname "$0")"
for f in evolve cookies hlavicka; do npx --yes esbuild@0.24.0 $f.js --minify --target=es2018 --outfile=$f.min.js; done
for f in evolve doplnky; do npx --yes esbuild@0.24.0 $f.css --minify --outfile=$f.min.css; done
