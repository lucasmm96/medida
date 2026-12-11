#!/usr/bin/env bash
#
# Bootstrap da toolchain Android no GitHub Codespaces — Medida.
#
# Instala JDK Temurin 17 e Android SDK em /tmp/medida-toolchain, nas versões
# fixadas em `.ai/specs/TECHNICAL.md` §19.1, e gera `env.sh` para carregar o
# ambiente com `source`.
#
# Uso:
#   bash scripts/setup-android-toolchain.sh --confirm-sdk-license
#   source /tmp/medida-toolchain/env.sh
#
# `--confirm-sdk-license` só é exigido quando falta algum pacote do SDK: instalar
# pacotes pelo `sdkmanager` faz o CLI registrar o aceite do Android SDK License
# Agreement (`licenses/android-sdk-license`). O usuário do projeto autorizou esse
# aceite; o script exige a confirmação explícita para não fazê-lo em silêncio.
#
# O script é idempotente: não rebaixa nem rebaixa nada que já esteja íntegro, não
# rebaixa arquivos cujo checksum confere, e não instala componentes além da lista.
# Não executa `prebuild` nem builds.
#
# Este script NÃO é executado automaticamente. Ver `CLAUDE.md` §8.

set -euo pipefail

# ---------------------------------------------------------------------------
# Versões fixadas — fonte: .ai/specs/TECHNICAL.md §19.1
# ---------------------------------------------------------------------------
TOOLCHAIN_ROOT="${MEDIDA_TOOLCHAIN_ROOT:-/tmp/medida-toolchain}"
ANDROID_HOME_DIR="$TOOLCHAIN_ROOT/android-sdk"

JDK_DIR_NAME="jdk-17.0.21.1+2"
JDK_VERSION_STRING="17.0.21.1"
JDK_URL="https://github.com/adoptium/temurin17-binaries/releases/download/jdk-17.0.21.1%2B2/OpenJDK17U-jdk_x64_linux_hotspot_17.0.21.1_2.tar.gz"
JDK_SHA256="0b0ac5eab6db6abaec68c9913bcddb31321e5da411c45073d520d9c125e6f7b4"
JDK_SIZE=193630735
JDK_ARCHIVE="OpenJDK17U-jdk_x64_linux_hotspot_17.0.21.1_2.tar.gz"

CLT_BUILD="17093898"
CLT_URL="https://dl.google.com/android/repository/commandlinetools-linux-17093898_latest.zip"
CLT_SHA1="004febf4fc1c08a429c3a8bb9811ce5b48c69652"
CLT_SIZE=172115615
CLT_ARCHIVE="commandlinetools-linux-17093898_latest.zip"

# Pacotes do SDK, com a versão esperada depois de instalados.
SDK_PACKAGES=(
  "platform-tools"
  "platforms;android-36"
  "platforms;android-37.0"
  "build-tools;36.0.0"
  "build-tools;37.0.0"
  "ndk;27.1.12297006"
  "cmake;3.22.1"
  "cmake;3.30.5"
)
EXPECTED_ADB_VERSION="37.0.3"
EXPECTED_NINJA_VERSION="1.10.2"

CONFIRM_LICENSE=0
for arg in "$@"; do
  case "$arg" in
    --confirm-sdk-license) CONFIRM_LICENSE=1 ;;
    -h|--help)
      sed -n '2,25p' "$0" | sed 's/^# \{0,1\}//'
      exit 0
      ;;
    *)
      echo "ERRO: argumento desconhecido: $arg" >&2
      echo "Uso: bash $0 [--confirm-sdk-license]" >&2
      exit 2
      ;;
  esac
done

# ---------------------------------------------------------------------------
# Utilidades
# ---------------------------------------------------------------------------
START_TS=$(date +%s)
N_ALREADY=0
N_INSTALLED=0
N_DOWNLOADED=0
BYTES_DOWNLOADED=0
CHANGES=()

log()  { printf '%s\n' "$*"; }
ok()   { printf '  [OK]      %s\n' "$*"; }
skip() { printf '  [PRONTO]  %s\n' "$*"; N_ALREADY=$((N_ALREADY + 1)); }
did()  { printf '  [FEITO]   %s\n' "$*"; N_INSTALLED=$((N_INSTALLED + 1)); CHANGES+=("$*"); }
warn() { printf '  [AVISO]   %s\n' "$*"; }
fail() { printf '  [ERRO]    %s\n' "$*" >&2; }

die() { fail "$*"; exit 1; }

have() { command -v "$1" >/dev/null 2>&1; }

for tool in curl tar unzip sha256sum sha1sum; do
  have "$tool" || die "ferramenta obrigatória ausente: $tool"
done

mkdir -p "$TOOLCHAIN_ROOT/downloads"

# Baixa e valida um arquivo. Reaproveita o arquivo local se o checksum conferir.
# Uso: fetch <url> <destino> <algoritmo> <checksum> <tamanho>
fetch() {
  local url="$1" dest="$2" algo="$3" sum="$4" size="$5"
  if [ -f "$dest" ]; then
    local have_sum
    have_sum=$("${algo}sum" "$dest" | awk '{print $1}')
    if [ "$have_sum" = "$sum" ] && [ "$(stat -c %s "$dest")" = "$size" ]; then
      skip "arquivo local íntegro: $(basename "$dest")"
      return 0
    fi
    warn "arquivo local divergente, será baixado de novo: $(basename "$dest")"
    rm -f "$dest"
  fi
  log "  baixando $(basename "$dest") ..."
  curl -fL --retry 3 --max-time 1800 -o "$dest" "$url" \
    || die "falha no download de $url"
  local got_sum got_size
  got_sum=$("${algo}sum" "$dest" | awk '{print $1}')
  got_size=$(stat -c %s "$dest")
  if [ "$got_sum" != "$sum" ]; then
    rm -f "$dest"
    die "checksum $algo divergente para $(basename "$dest"): esperado $sum, obtido $got_sum"
  fi
  if [ "$got_size" != "$size" ]; then
    rm -f "$dest"
    die "tamanho divergente para $(basename "$dest"): esperado $size, obtido $got_size"
  fi
  ok "baixado e verificado ($algo): $(basename "$dest")"
  N_DOWNLOADED=$((N_DOWNLOADED + 1))
  BYTES_DOWNLOADED=$((BYTES_DOWNLOADED + got_size))
}

# ---------------------------------------------------------------------------
# 1. JDK 17 (Temurin)
# ---------------------------------------------------------------------------
step_jdk() {
  log ""
  log "1) JDK Temurin $JDK_VERSION_STRING"
  local jdk="$TOOLCHAIN_ROOT/$JDK_DIR_NAME"
  if [ -x "$jdk/bin/java" ] && [ -x "$jdk/bin/javac" ]; then
    local v
    v=$("$jdk/bin/java" -version 2>&1 | head -1)
    if printf '%s' "$v" | grep -q "$JDK_VERSION_STRING"; then
      skip "JDK $JDK_VERSION_STRING já instalado em $jdk"
      return 0
    fi
    die "JDK presente em $jdk mas com versão inesperada: $v (esperado $JDK_VERSION_STRING). Remova o diretório manualmente se quiser reinstalar."
  fi
  fetch "$JDK_URL" "$TOOLCHAIN_ROOT/downloads/$JDK_ARCHIVE" sha256 "$JDK_SHA256" "$JDK_SIZE"
  tar -xzf "$TOOLCHAIN_ROOT/downloads/$JDK_ARCHIVE" -C "$TOOLCHAIN_ROOT" \
    || die "falha ao extrair o JDK"
  [ -x "$jdk/bin/java" ] || die "extração do JDK não produziu $jdk/bin/java"
  did "JDK $JDK_VERSION_STRING instalado em $jdk"
}

# ---------------------------------------------------------------------------
# 2. Android command-line tools
# ---------------------------------------------------------------------------
step_cmdline_tools() {
  log ""
  log "2) Android command-line tools (build $CLT_BUILD)"
  local clt="$ANDROID_HOME_DIR/cmdline-tools/latest"
  if [ -x "$clt/bin/sdkmanager" ]; then
    local rev
    rev=$(grep -E '^Pkg.Revision=' "$clt/source.properties" 2>/dev/null | cut -d= -f2 || true)
    if [ "$rev" = "24.0" ]; then
      skip "command-line tools já instalados em $clt"
      return 0
    fi
    die "command-line tools presentes em $clt com Pkg.Revision='$rev' (esperado 24.0). Não sobrescrevo silenciosamente."
  fi
  fetch "$CLT_URL" "$TOOLCHAIN_ROOT/downloads/$CLT_ARCHIVE" sha1 "$CLT_SHA1" "$CLT_SIZE"
  local tmp="$TOOLCHAIN_ROOT/downloads/clt-extract"
  rm -rf "$tmp"
  mkdir -p "$tmp"
  unzip -q "$TOOLCHAIN_ROOT/downloads/$CLT_ARCHIVE" -d "$tmp" || die "falha ao extrair os command-line tools"
  mkdir -p "$clt"
  cp -a "$tmp/cmdline-tools/." "$clt/"
  rm -rf "$tmp"
  [ -x "$clt/bin/sdkmanager" ] || die "instalação dos command-line tools não produziu $clt/bin/sdkmanager"
  did "command-line tools instalados em $clt"
}

# ---------------------------------------------------------------------------
# 3. Pacotes do SDK
# ---------------------------------------------------------------------------
sdkmanager_bin() { printf '%s' "$ANDROID_HOME_DIR/cmdline-tools/latest/bin/sdkmanager"; }

installed_paths() {
  # Lista os caminhos instalados, normalizando `;` para `/` como o CLI imprime.
  "$(sdkmanager_bin)" --sdk_root="$ANDROID_HOME_DIR" --list_installed </dev/null 2>/dev/null \
    | awk '/^  [a-z]/ {print $1}' | sort -u
}

missing_packages() {
  local installed missing=()
  installed=$(installed_paths)
  local pkg as_path
  for pkg in "${SDK_PACKAGES[@]}"; do
    as_path="${pkg//;/\/}"
    if ! printf '%s\n' "$installed" | grep -qx "$as_path"; then
      missing+=("$pkg")
    fi
  done
  printf '%s\n' "${missing[@]+"${missing[@]}"}"
}

step_sdk_packages() {
  log ""
  log "3) Pacotes do SDK"
  local missing
  missing=$(missing_packages)
  if [ -z "$missing" ]; then
    skip "os ${#SDK_PACKAGES[@]} pacotes já estão instalados"
    return 0
  fi

  log "  faltam:"
  printf '    - %s\n' $missing
  log ""
  log "  Instalar esses pacotes faz o CLI registrar o aceite do Android SDK"
  log "  License Agreement em $ANDROID_HOME_DIR/licenses/android-sdk-license."
  log "  Nenhum aceite é feito sem confirmação explícita."

  if [ "$CONFIRM_LICENSE" != "1" ]; then
    if [ -t 0 ]; then
      printf '  Confirma a instalação e o aceite? [s/N] '
      read -r answer
      case "$answer" in
        s|S|y|Y|sim|SIM) ;;
        *) fail "instalação cancelada pelo usuário"; exit 3 ;;
      esac
    else
      fail "faltam pacotes do SDK e --confirm-sdk-license não foi informado."
      fail "Execute: bash $0 --confirm-sdk-license"
      exit 3
    fi
  fi

  # shellcheck disable=SC2086
  "$(sdkmanager_bin)" --sdk_root="$ANDROID_HOME_DIR" --install $missing </dev/null \
    || die "falha ao instalar pacotes do SDK"
  did "pacotes instalados: $(printf '%s ' $missing)"
}

# ---------------------------------------------------------------------------
# 4. env.sh
# ---------------------------------------------------------------------------
step_env_sh() {
  log ""
  log "4) env.sh"
  local env_file="$TOOLCHAIN_ROOT/env.sh"
  local content
  content=$(cat <<EOF
# Sessão de desenvolvimento Android — Medida (Codespaces).
# Gerado por scripts/setup-android-toolchain.sh. Carregue com: source $env_file
export JAVA_HOME=$TOOLCHAIN_ROOT/$JDK_DIR_NAME
export ANDROID_HOME=$ANDROID_HOME_DIR
export ANDROID_SDK_ROOT=$ANDROID_HOME_DIR
export PATH="\$JAVA_HOME/bin:\$ANDROID_HOME/cmdline-tools/latest/bin:\$ANDROID_HOME/platform-tools:\$PATH"
EOF
)
  if [ -f "$env_file" ] && [ "$(cat "$env_file")" = "$content" ]; then
    skip "env.sh já está atualizado"
  else
    printf '%s\n' "$content" > "$env_file"
    did "env.sh gravado em $env_file"
  fi
}

# ---------------------------------------------------------------------------
# 5. Validação
# ---------------------------------------------------------------------------
check_eq() { # rótulo, obtido, esperado
  if [ "$2" = "$3" ]; then
    ok "$1: $2"
  else
    fail "$1: obtido '$2', esperado '$3'"
    return 1
  fi
}

step_validate() {
  log ""
  log "5) Validação"
  local rc=0 jdk="$TOOLCHAIN_ROOT/$JDK_DIR_NAME"

  local jv
  jv=$("$jdk/bin/java" -version 2>&1 | head -1 | sed -E 's/.*"([^"]+)".*/\1/')
  check_eq "java -version" "$jv" "$JDK_VERSION_STRING" || rc=1

  local jc
  jc=$("$jdk/bin/javac" -version 2>&1 | awk '{print $2}')
  check_eq "javac -version" "$jc" "$JDK_VERSION_STRING" || rc=1

  local adb_bin="$ANDROID_HOME_DIR/platform-tools/adb"
  if [ -x "$adb_bin" ]; then
    local av
    av=$("$adb_bin" version 2>&1 | sed -n '2p' | sed -E 's/^Version ([0-9.]+).*/\1/')
    check_eq "adb version" "$av" "$EXPECTED_ADB_VERSION" || rc=1
  else
    fail "adb ausente em $adb_bin"; rc=1
  fi

  local pkg
  for pkg in "platforms/android-36" "platforms/android-37.0" "build-tools/36.0.0" "build-tools/37.0.0" \
             "ndk/27.1.12297006" "cmake/3.22.1" "cmake/3.30.5"; do
    if [ -d "$ANDROID_HOME_DIR/$pkg" ]; then
      ok "presente: $pkg"
    else
      fail "ausente: $pkg"; rc=1
    fi
  done

  local v
  for v in 3.22.1 3.30.5; do
    local nv
    nv=$("$ANDROID_HOME_DIR/cmake/$v/bin/ninja" --version 2>/dev/null || echo ausente)
    check_eq "ninja (cmake $v)" "$nv" "$EXPECTED_NINJA_VERSION" || rc=1
  done

  return $rc
}

# ---------------------------------------------------------------------------
# Execução
# ---------------------------------------------------------------------------
log "Bootstrap da toolchain Android — Medida"
log "Destino: $TOOLCHAIN_ROOT"

step_jdk
step_cmdline_tools
step_sdk_packages
step_env_sh

if step_validate; then
  VALIDATION="válida"
else
  VALIDATION="COM FALHAS"
fi

ELAPSED=$(( $(date +%s) - START_TS ))

log ""
log "--------------------------------------------------------------------"
log "Resumo"
log "  já estava instalado : $N_ALREADY"
log "  instalado agora     : $N_INSTALLED"
log "  arquivos baixados   : $N_DOWNLOADED ($(( BYTES_DOWNLOADED / 1048576 )) MB)"
log "  tempo               : ${ELAPSED}s"
log "  validação           : $VALIDATION"
if [ "${#CHANGES[@]}" -gt 0 ]; then
  log "  alterações:"
  for c in "${CHANGES[@]}"; do log "    - $c"; done
fi
log ""
log "Para usar nesta sessão:"
log "  source $TOOLCHAIN_ROOT/env.sh"
log "Para conferir o ambiente:"
log "  bash scripts/verify-android-env.sh"
log "--------------------------------------------------------------------"

[ "$VALIDATION" = "válida" ] || exit 1
