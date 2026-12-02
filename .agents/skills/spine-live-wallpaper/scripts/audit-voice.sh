#!/usr/bin/env bash
# List voice keys + durations for every language folder, flag mismatches.
# Usage: audit-voice.sh <voice-root> [prefix]
#   audit-voice.sh erpin/assets/voice
#   audit-voice.sh erpin/assets/voice Voice_Erpin_
set -u

root=${1:-}
prefix=${2:-}
if [ -z "$root" ] || [ ! -d "$root" ]; then
  echo "usage: $0 <voice-root> [filename-prefix]" >&2
  exit 2
fi

langs=$(find "$root" -mindepth 1 -maxdepth 1 -type d -printf '%f\n' | sort)
echo "languages: $(echo "$langs" | tr '\n' ' ')"
echo

for lang in $langs; do
  echo "== $lang"
  for f in "$root/$lang"/*.ogg; do
    [ -e "$f" ] || continue
    base=$(basename "$f" .ogg)
    key=${base#"$prefix"}
    dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f" 2>/dev/null)
    printf "%7.2fs  %s\n" "${dur:-0}" "$key"
  done | sort -n
  echo
done

# key parity between the first two languages
first=$(echo "$langs" | sed -n 1p)
second=$(echo "$langs" | sed -n 2p)
if [ -n "$second" ]; then
  echo "== keys only in one language ($first vs $second)"
  comm -3 \
    <(ls "$root/$first" 2>/dev/null | sed 's/\.ogg$//' | sort) \
    <(ls "$root/$second" 2>/dev/null | sed 's/\.ogg$//' | sort)
  echo
fi

echo "== skin-suffixed keys"
ls "$root/$first" 2>/dev/null | sed 's/\.ogg$//' | grep -E '_Skin[0-9]+$' | sed 's/_Skin[0-9]*$//' | sort -u
