#!/usr/bin/env bash
set -euo pipefail

# Mode: 1 = dry-run (hanya tampilkan), 0 = eksekusi rename
DRY_RUN="${1:-1}"
TARGET_DIRS=("./src" "./electron")
UI_DIR="./src/components/ui"
ROUTE_TREE_FILE="./src/routeTree.gen.ts"

for dir in "${TARGET_DIRS[@]}"; do
  if [[ ! -d "$dir" ]]; then
    echo "Folder $dir tidak ditemukan." >&2
    exit 1
  fi
done

is_ignored_path() {
  local p="${1#./}"
  if [[ "$p" == "src/routeTree.gen.ts" ]]; then
    return 0
  fi
  if [[ "$p" == src/components/ui/* ]] || [[ "$p" == "src/components/ui" ]]; then
    return 0
  fi
  return 1
}

split_words() {
  local raw="$1"
  printf '%s' "$raw" \
    | sed -E 's/([a-z0-9])([A-Z])/\1 \2/g; s/([A-Z]+)([A-Z][a-z])/\1 \2/g; s/[-_[:space:].]+/ /g' \
    | tr '[:upper:]' '[:lower:]'
}

to_pascal() {
  local words
  words=$(split_words "$1")
  local out=""
  for w in $words; do
    out+="$(printf '%s' "${w:0:1}" | tr '[:lower:]' '[:upper:]')${w:1}"
  done
  printf '%s' "$out"
}

to_camel() {
  local words
  words=$(split_words "$1")
  local out=""
  local first=1
  for w in $words; do
    if [[ "$first" -eq 1 ]]; then
      out+="$w"
      first=0
    else
      out+="$(printf '%s' "${w:0:1}" | tr '[:lower:]' '[:upper:]')${w:1}"
    fi
  done
  printf '%s' "$out"
}

compute_target_filename() {
  local filepath="$1"
  local base
  base=$(basename "$filepath")
  local lower_path
  lower_path=$(printf '%s' "$filepath" | tr '[:upper:]' '[:lower:]')

  # 1. File tipe / deklarasi (*.d.ts, *.types.ts, atau di folder /types/)
  if [[ "$base" == *.d.ts ]]; then
    local stem="${base%.d.ts}"
    printf '%s.d.ts' "$(to_camel "$stem")"
    return
  fi
  if [[ "$base" == *.types.ts ]]; then
    local stem="${base%.types.ts}"
    printf '%s.types.ts' "$(to_camel "$stem")"
    return
  fi
  if [[ "$lower_path" == */types/* ]]; then
    local ext=".${base##*.}"
    local stem="${base%.*}"
    printf '%s%s' "$(to_camel "$stem")" "$ext"
    return
  fi

  # 2. Hook (di folder /hooks/ atau nama berawalan use- / use)
  if [[ "$lower_path" == */hooks/* ]] || [[ "$base" =~ ^use(-|[A-Z]) ]]; then
    local ext=".${base##*.}"
    local stem="${base%.*}"
    local camel
    camel=$(to_camel "$stem")
    if [[ "$camel" != use* ]]; then
      camel="use$(printf '%s' "${camel:0:1}" | tr '[:lower:]' '[:upper:]')${camel:1}"
    fi
    printf '%s%s' "$camel" "$ext"
    return
  fi

  # 3. Utilitas / helper / API / konstanta / config / modul electron
  if [[ "$base" == *.constants.ts ]]; then
    local stem="${base%.constants.ts}"
    printf '%s.constants.ts' "$(to_camel "$stem")"
    return
  fi
  if [[ "$base" == *.config.ts ]]; then
    local stem="${base%.config.ts}"
    printf '%s.config.ts' "$(to_camel "$stem")"
    return
  fi
  if [[ "$lower_path" == */lib/* ]] || [[ "$lower_path" == */utils/* ]] || [[ "$lower_path" == */api/* ]] || [[ "$lower_path" == ./electron/* ]] || [[ "$base" == *Api.ts ]] || [[ "$base" == *-api.ts ]]; then
    local ext=".${base##*.}"
    local stem="${base%.*}"
    printf '%s%s' "$(to_camel "$stem")" "$ext"
    return
  fi

  # 4. Komponen & halaman -> PascalCase
  local ext=""
  local stem="$base"
  if [[ "$base" == *.* ]]; then
    ext=".${base##*.}"
    stem="${base%.*}"
  fi
  printf '%s%s' "$(to_pascal "$stem")" "$ext"
}

while IFS= read -r -d '' filepath; do
  if is_ignored_path "$filepath"; then
    continue
  fi

  dir=$(dirname "$filepath")
  base=$(basename "$filepath")

  if [[ "$base" == "index.ts" || "$base" == "index.tsx" ]]; then
    continue
  fi

  new_base=$(compute_target_filename "$filepath")
  if [[ "$base" == "$new_base" ]]; then
    continue
  fi

  new_path="$dir/$new_base"

  if [[ "$DRY_RUN" == "1" ]]; then
    printf '[DRY-RUN] %s -> %s\n' "$filepath" "$new_path"
  else
    if git ls-files --error-unmatch "$filepath" >/dev/null 2>&1; then
      if [[ "$(printf '%s' "$filepath" | tr '[:upper:]' '[:lower:]')" == "$(printf '%s' "$new_path" | tr '[:upper:]' '[:lower:]')" ]]; then
        tmp_path="${filepath}.__tmp_rename__"
        git mv "$filepath" "$tmp_path"
        git mv "$tmp_path" "$new_path"
      else
        git mv "$filepath" "$new_path"
      fi
    else
      mv "$filepath" "$new_path"
    fi
    printf '[RENAMED] %s -> %s\n' "$filepath" "$new_path"
  fi
done < <(
  find "${TARGET_DIRS[@]}" \
    \( -path "$UI_DIR" -o -path "$UI_DIR/*" -o -path "$ROUTE_TREE_FILE" \) -prune \
    -o -type f -print0
)