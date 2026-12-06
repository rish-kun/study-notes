#!/bin/sh
# Usage: ./build-part.sh part1   (compiles parts/part1.tex alone to check its TikZ; PDF lands in build/part1.pdf)
# Exit 0 and "OK" only when a PDF was produced; a part with no diagram yet exits 1 ("NO PDF").
# Compilation runs in /tmp because OneDrive and other synced folders can stall pdflatex writes.
# The /tmp folder is the "build" entry of diagrams.json plus "-parts" (default /tmp/notes-diagrams-parts).
cd "$(dirname "$0")" || exit 1
P="$1"; SRC="$(pwd)"
[ -n "$P" ] && [ -f "parts/$P.tex" ] || { echo "usage: ./build-part.sh partN (parts/partN.tex must exist)"; exit 1; }
BASE=$(python3 -I -c 'import json,os,sys; p="diagrams.json"; print((json.load(open(p)).get("build") if os.path.exists(p) else None) or "/tmp/notes-diagrams")')
OUT="$BASE-parts"
case "$OUT" in /tmp/*) ;; *) echo "build folder $OUT must be under /tmp"; exit 1;; esac
mkdir -p "$OUT" build
rm -f "$OUT/$P.pdf"   # a PDF left from an earlier run must not pass for this one
for i in 1 2; do
  TEXINPUTS="$SRC//:" pdflatex -interaction=nonstopmode -halt-on-error -output-directory="$OUT" -jobname="$P" "\def\partfile{$P}\input{test-part}" > "$OUT/$P.console.log" 2>&1
  S=$?; [ $S -ne 0 ] && break
done
if [ $S -ne 0 ]; then echo "BUILD FAILED. Errors (full log: $OUT/$P.log):"; grep -n -A6 '^!' "$OUT/$P.log" | head -60; exit 1; fi
if [ ! -s "$OUT/$P.pdf" ]; then
  rm -f "build/$P.pdf"
  if grep -q 'No pages of output' "$OUT/$P.log" 2>/dev/null; then echo "NO PDF: parts/$P.tex has no diagram yet (pdflatex: No pages of output). Nothing to check."
  else echo "NO PDF: pdflatex wrote no $OUT/$P.pdf (full log: $OUT/$P.log)"; fi
  exit 1
fi
cp "$OUT/$P.pdf" "build/$P.pdf" || { echo "could not copy $OUT/$P.pdf to build/$P.pdf"; exit 1; }
echo "OK: build/$P.pdf"
grep -E "Overfull \\\\hbox \(([3-9][0-9]|[0-9]{3,})" "$OUT/$P.log" | head -10
if grep -n -e '---' -e "$(printf '\342\200\224')" -e "$(printf '\342\200\223')" "parts/$P.tex"; then echo "FORBIDDEN DASH FOUND above (no em dashes or en dashes allowed)"; exit 2; fi
exit 0
