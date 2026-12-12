#!/bin/zsh
# pristine renders (PPM) and pdftohtml xml for every deck of comparc-a
D="/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/lectures"
cd /tmp/pdfdark-arch; mkdir -p ppm xmlall
typeset -A M
M=(L1 "Lec 1-3_Introduction and CPU Performance Measurement.pdf" L4 "Lec 4-6_MIPS Instruction Set.pdf" L7 "Lec 7-8 Arithmetic for Computers.pdf" L10 "Lec 10-11 ALU Design.pdf" L12 "Lec 12-13 Single Cycle Datapath Implementation.pdf" L13 "Lec 13 Single Cycle Control Unit.pdf" L14 "Lec 14-15 Multicycle Datapath Implementation.pdf" L16 "Lec 16-17 Multicycle Control.pdf" L18 "Lec 18-20 Pipelined Architecture.pdf")
for k in ${(k)M}; do
  ( pdftoppm -scale-to-x 1280 -scale-to-y 720 "$D/${M[$k]}" ppm/$k; mkdir -p xmlall/$k; pdftohtml -xml -q -enc UTF-8 "$D/${M[$k]}" xmlall/$k/d >/dev/null 2>&1 ) &
done
wait
ls ppm | wc -l; du -sh ppm xmlall
