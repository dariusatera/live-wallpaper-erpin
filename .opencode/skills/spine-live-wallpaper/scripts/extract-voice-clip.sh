#!/usr/bin/env bash
# Cut a short clip out of a voice line and loudness-match it.
# Usage: extract-voice-clip.sh <in.ogg> <out.ogg> <startSec> <endSec> [targetDbm]
#   extract-voice-clip.sh kr/Voice_Erpin_DutchRubEnd1.ogg kr/Voice_Erpin_Startle1.ogg 0 0.34 -12
#
# Find good boundaries first:
#   ffmpeg -hide_banner -i in.ogg -af "silencedetect=noise=-30dB:d=0.06" -f null -
set -u

in=${1:-}; out=${2:-}; start=${3:-0}; end=${4:-}; target=${5:--12}
if [ -z "$in" ] || [ -z "$out" ] || [ -z "$end" ]; then
  echo "usage: $0 <in.ogg> <out.ogg> <startSec> <endSec> [targetDbm]" >&2
  exit 2
fi
[ -f "$in" ] || { echo "missing input: $in" >&2; exit 2; }

tmp=$(mktemp -t clipXXXXXX.ogg)
fade_out=$(awk -v e="$end" -v s="$start" 'BEGIN{d=e-s; print (d>0.10 ? d-0.05 : d*0.5)}')

ffmpeg -y -hide_banner -loglevel error -i "$in" \
  -af "atrim=${start}:${end},afade=t=in:st=0:d=0.008,afade=t=out:st=${fade_out}:d=0.05" \
  -c:a libvorbis -q:a 8 "$tmp" || exit 1

mean=$(ffmpeg -hide_banner -i "$tmp" -af volumedetect -f null - 2>&1 \
  | grep mean_volume | sed 's/.*: //; s/ dB//')
gain=$(awk -v m="${mean:-0}" -v t="$target" 'BEGIN{printf "%.1f", t-m}')

ffmpeg -y -hide_banner -loglevel error -i "$tmp" \
  -af "volume=${gain}dB,alimiter=limit=0.95" -c:a libvorbis -q:a 6 "$out" || exit 1

dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$out")
newmean=$(ffmpeg -hide_banner -i "$out" -af volumedetect -f null - 2>&1 \
  | grep mean_volume | sed 's/.*: //')
rm -f "$tmp"
printf "%s  %5.2fs  gain=%sdB  mean=%s\n" "$(basename "$out")" "$dur" "$gain" "$newmean"
