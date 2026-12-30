#!/usr/bin/env bash
# Baixa para a pasta "capas" as capas dos cursos listados em cursos_udemy.json.
#
# Uso: bash baixar_capas.sh
#
# Só baixa o que ainda falta. Precisa de bash, curl e node
# (no Windows, use o Git Bash).

set -u
cd "$(dirname "${BASH_SOURCE[0]}")" || exit 1

JSON="cursos_udemy.json"

command -v curl >/dev/null || { echo "O curl não está instalado."; exit 1; }
command -v node >/dev/null || { echo "O Node.js não está instalado."; exit 1; }
[ -f "$JSON" ] || { echo "Não encontrei $JSON."; exit 1; }

# Uma linha por curso: endereço|arquivo de destino
cursos=$(node -e '
const { cursos } = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"));
for (const c of cursos) {
    if (!/^https:\/\/[^|\s]+$/.test(c.imagem_url) || !/^capas\/[a-z0-9_-]+\.jpg$/.test(c.imagem_local)) {
        console.error(`imagem_url ou imagem_local inválida no curso ${c.id}: ${c.titulo}`);
        process.exit(1);
    }
    console.log(`${c.imagem_url}|${c.imagem_local}`);
}' "$JSON") || exit 1
cursos=$(printf '%s' "$cursos" | tr -d '\r')
[ -n "$cursos" ] || { echo "Não há cursos em $JSON."; exit 1; }
total=$(printf '%s\n' "$cursos" | wc -l | tr -d ' ')

mkdir -p capas || exit 1
novas=0; falhas=0

while IFS='|' read -r url destino; do
  [ -s "$destino" ] && continue
  if curl -fsSL --retry 2 --max-time 30 -A "Mozilla/5.0" \
       -o "$destino.parcial" "$url" </dev/null &&
     [ "$(head -c 2 "$destino.parcial" | od -An -tx1 | tr -d ' \n')" = "ffd8" ]; then
    mv "$destino.parcial" "$destino"
    novas=$((novas + 1))
    echo "Baixada: $destino"
    sleep 0.2
  else
    rm -f "$destino.parcial"
    falhas=$((falhas + 1))
    echo "FALHOU: $destino"
  fi
done <<< "$cursos"

echo "$((total - falhas)) de $total capas na pasta capas ($novas novas)."
if [ "$falhas" -gt 0 ]; then
  echo "$falhas falharam. Rode de novo para tentar só essas."
  exit 1
fi
