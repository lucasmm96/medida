#!/usr/bin/env bash
#
# Verificação do ambiente Android no GitHub Codespaces — Medida.
#
# Somente leitura: não instala, não apaga, não move, não modifica e não encerra
# processos. Apropriado para o início de uma sessão de desenvolvimento.
#
# Uso:  bash scripts/verify-android-env.sh
#
# Saída classificada em [OK], [AVISO], [ERRO] e uma lista de AÇÕES RECOMENDADAS.
# Código de saída: 0 se não houver ERRO; 1 se houver ao menos um ERRO.
#
# Este script NÃO é executado automaticamente. Ver `CLAUDE.md` §8.

set -uo pipefail

TOOLCHAIN_ROOT="${MEDIDA_TOOLCHAIN_ROOT:-/tmp/medida-toolchain}"
ENV_FILE="$TOOLCHAIN_ROOT/env.sh"
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

JDK_DIR_NAME="jdk-17.0.21.1+2"
EXPECTED_JAVA="17.0.21.1"
EXPECTED_ADB="37.0.3"
EXPECTED_NINJA="1.10.2"
EXPECTED_GRADLE="9.4.1"

N_OK=0
N_WARN=0
N_ERR=0
ACTIONS=()

ok()   { printf '  [OK]      %s\n' "$*"; N_OK=$((N_OK + 1)); }
warn() { printf '  [AVISO]   %s\n' "$*"; N_WARN=$((N_WARN + 1)); }
err()  { printf '  [ERRO]    %s\n' "$*"; N_ERR=$((N_ERR + 1)); }
act()  { ACTIONS+=("$*"); }
hdr()  { printf '\n-- %s --\n' "$*"; }

prop() { # arquivo, chave
  [ -f "$1" ] || { printf ''; return; }
  sed -nE "s/^[[:space:]]*$2[[:space:]]*=[[:space:]]*(.*)$/\1/p" "$1" | head -1
}

human_gb() { awk -v m="$1" 'BEGIN{printf "%.1f GB", m/1024}'; }

printf '== Medida — verificação do ambiente Android (Codespaces) ==\n'
printf 'Data: %s\n' "$(date -Is)"
printf 'Raiz da toolchain: %s\n' "$TOOLCHAIN_ROOT"
printf 'Projeto: %s\n' "$PROJECT_ROOT"

# ---------------------------------------------------------------------------
hdr "Toolchain — JDK"
JDK="$TOOLCHAIN_ROOT/$JDK_DIR_NAME"
if [ -x "$JDK/bin/java" ]; then
  jv=$("$JDK/bin/java" -version 2>&1 | head -1 | sed -E 's/.*"([^"]+)".*/\1/')
  if [ "$jv" = "$EXPECTED_JAVA" ]; then
    ok "JDK em $JDK — java $jv"
  else
    err "JDK em $JDK com versão $jv (esperado $EXPECTED_JAVA)"
    act "Reinstalar a toolchain: bash scripts/setup-android-toolchain.sh"
  fi
  jc=$("$JDK/bin/javac" -version 2>&1 | awk '{print $2}')
  [ "$jc" = "$EXPECTED_JAVA" ] && ok "javac $jc" || err "javac $jc (esperado $EXPECTED_JAVA)"
else
  err "JDK ausente em $JDK"
  act "A toolchain não está instalada: bash scripts/setup-android-toolchain.sh --confirm-sdk-license"
fi

hdr "Toolchain — variáveis de ambiente"
if [ -f "$ENV_FILE" ]; then
  ok "env.sh presente: $ENV_FILE"
  if [ -n "${JAVA_HOME:-}" ] && [ "$JAVA_HOME" = "$TOOLCHAIN_ROOT/$JDK_DIR_NAME" ]; then
    ok "JAVA_HOME ativo aponta para a toolchain: $JAVA_HOME"
  else
    warn "JAVA_HOME ativo é '${JAVA_HOME:-<vazio>}' — a sessão atual não carregou o env.sh"
    act "Carregar o ambiente: source $ENV_FILE"
  fi
  if [ -n "${ANDROID_HOME:-}" ]; then
    ok "ANDROID_HOME: $ANDROID_HOME"
  else
    warn "ANDROID_HOME não definido na sessão atual"
    act "Carregar o ambiente: source $ENV_FILE"
  fi
else
  warn "env.sh ausente em $ENV_FILE"
  act "Rodar o bootstrap para gerar o env.sh: bash scripts/setup-android-toolchain.sh --confirm-sdk-license"
fi

# ---------------------------------------------------------------------------
ANDROID_HOME_DIR="$TOOLCHAIN_ROOT/android-sdk"
hdr "Toolchain — Android SDK"
if [ -d "$ANDROID_HOME_DIR" ]; then
  ok "SDK presente em $ANDROID_HOME_DIR"
else
  err "SDK ausente em $ANDROID_HOME_DIR"
  act "A toolchain não está instalada: bash scripts/setup-android-toolchain.sh --confirm-sdk-license"
fi

clt_props="$ANDROID_HOME_DIR/cmdline-tools/latest/source.properties"
if [ -f "$clt_props" ]; then
  ok "command-line tools — Pkg.Revision=$(prop "$clt_props" 'Pkg\.Revision')"
else
  err "command-line tools ausentes"
fi

pt_props="$ANDROID_HOME_DIR/platform-tools/source.properties"
if [ -f "$pt_props" ]; then
  ptv=$(prop "$pt_props" 'Pkg\.Revision')
  [ "$ptv" = "$EXPECTED_ADB" ] && ok "platform-tools $ptv" || { err "platform-tools $ptv (esperado $EXPECTED_ADB)"; act "Reinstalar platform-tools pelo bootstrap"; }
else
  err "platform-tools ausentes"
fi

for p in "platforms/android-36" "platforms/android-37.0"; do
  f="$ANDROID_HOME_DIR/$p/source.properties"
  if [ -f "$f" ]; then
    ok "$p — API $(prop "$f" 'AndroidVersion\.ApiLevel')"
  else
    err "$p ausente"
  fi
done

for b in 36.0.0 37.0.0; do
  f="$ANDROID_HOME_DIR/build-tools/$b/source.properties"
  if [ -f "$f" ]; then
    ok "build-tools $b"
  else
    err "build-tools $b ausente"
  fi
done

ndk_dir="$ANDROID_HOME_DIR/ndk/27.1.12297006"
if [ -d "$ndk_dir" ]; then
  ok "NDK 27.1.12297006 ($(prop "$ndk_dir/source.properties" 'Pkg\.ReleaseName'))"
else
  err "NDK 27.1.12297006 ausente"
fi

for v in 3.22.1 3.30.5; do
  c="$ANDROID_HOME_DIR/cmake/$v"
  if [ -x "$c/bin/cmake" ]; then
    nv=$("$c/bin/ninja" --version 2>/dev/null || echo ausente)
    if [ "$nv" = "$EXPECTED_NINJA" ]; then
      ok "CMake $v com ninja $nv"
    else
      warn "CMake $v com ninja $nv (esperado $EXPECTED_NINJA)"
    fi
  else
    err "CMake $v ausente"
  fi
done

# ---------------------------------------------------------------------------
hdr "Projeto"
gradlew="$PROJECT_ROOT/android/gradlew"
if [ -x "$gradlew" ]; then
  gv=$(sed -nE 's/.*gradle-([0-9.]+)-bin\.zip.*/\1/p' "$PROJECT_ROOT/android/gradle/wrapper/gradle-wrapper.properties" | head -1)
  if [ "$gv" = "$EXPECTED_GRADLE" ]; then
    ok "Gradle Wrapper $gv"
  else
    warn "Gradle Wrapper $gv (esperado $EXPECTED_GRADLE)"
  fi
else
  err "android/gradlew ausente — o projeto nativo não foi gerado"
  act "Gerar o projeto nativo: npx expo prebuild --platform android"
fi

if [ -d "$PROJECT_ROOT/node_modules" ]; then
  nm_mb=$(du -sm "$PROJECT_ROOT/node_modules" 2>/dev/null | cut -f1)
  ok "node_modules presente ($(human_gb "${nm_mb:-0}"))"
else
  err "node_modules ausente"
  act "Instalar dependências: npm ci  (custa recompilação nativa completa — ver CLAUDE.md §8)"
fi

if [ -d "$PROJECT_ROOT/android" ]; then
  ok "android/ gerado"
else
  warn "android/ ausente"
fi

# Artefatos nativos caros: perder qualquer um custa o build frio.
native_missing=0
for m in react-native-reanimated react-native-worklets expo-modules-core react-native-screens react-native-gesture-handler; do
  d="$PROJECT_ROOT/node_modules/$m/android/build"
  [ -d "$d" ] || native_missing=$((native_missing + 1))
done
if [ "$native_missing" -eq 0 ]; then
  tot_mb=$(du -sm "$PROJECT_ROOT"/node_modules/{react-native-reanimated,react-native-worklets,expo-modules-core,react-native-screens,react-native-gesture-handler}/android/{build,.cxx} 2>/dev/null | awk '{s+=$1} END{printf "%d", s}')
  ok "saídas nativas presentes nos módulos ($(human_gb "${tot_mb:-0}") em build/ + .cxx) — preservar"
else
  warn "$native_missing de 5 módulos nativos sem saída compilada"
  act "O próximo build recompilará o nativo: é caminho FRIO (~14 min). Ver CLAUDE.md §8."
fi

if [ -d "$PROJECT_ROOT/android/app/build" ]; then
  ok "android/app/build presente"
else
  warn "android/app/build ausente"
fi
if [ -d "$PROJECT_ROOT/android/app/.cxx" ]; then
  ok "android/app/.cxx presente"
else
  warn "android/app/.cxx ausente"
fi

# ---------------------------------------------------------------------------
hdr "Recursos"
while read -r fs size used avail pct mount; do
  [ "$fs" = "Filesystem" ] && continue
  # `df -m` já devolve blocos de 1 MB; não converter antes de human_gb.
  avail_mb=$avail
  if [ "$avail_mb" -lt 2048 ]; then
    err "$mount com $(human_gb "$avail_mb") livres ($pct usado)"
    act "Liberar espaço antes de builds; ver CLAUDE.md §8 (operações caras)."
  elif [ "$avail_mb" -lt 5120 ]; then
    warn "$mount com $(human_gb "$avail_mb") livres ($pct usado)"
  else
    ok "$mount com $(human_gb "$avail_mb") livres ($pct usado)"
  fi
done < <(df -m /workspaces /tmp / 2>/dev/null | sort -u -k1,1)

mem_total=$(awk '/^MemTotal:/{print $2}' /proc/meminfo)
mem_avail_mb=$(( $(awk '/^MemAvailable:/{print $2}' /proc/meminfo) / 1024 ))
if [ "$mem_avail_mb" -lt 1200 ]; then
  err "memória disponível ${mem_avail_mb} MB"
  act "Memória baixa: encerrar daemons ociosos antes de build pesado (./gradlew --stop) ou interromper."
elif [ "$mem_avail_mb" -lt 2500 ]; then
  warn "memória disponível ${mem_avail_mb} MB (de $((mem_total / 1024)) MB)"
else
  ok "memória disponível ${mem_avail_mb} MB (de $((mem_total / 1024)) MB)"
fi

swap_kb=$(awk '/^SwapTotal:/{print $2}' /proc/meminfo)
if [ "${swap_kb:-0}" -eq 0 ]; then
  ok "swap: ausente (esperado neste ambiente)"
else
  warn "swap presente: $((swap_kb / 1024)) MB — não é o estado documentado"
fi

nproc_val=$(nproc)
if [ "$nproc_val" -le 2 ]; then
  ok "CPUs: $nproc_val (esperado no basicLinux32gb)"
else
  warn "CPUs: $nproc_val (documentado: 2)"
fi

guh="${GRADLE_USER_HOME:-}"
if [ -z "$guh" ]; then
  ok "GRADLE_USER_HOME não definido — padrão ~/.gradle (decisão aprovada: preservar)"
  guh="$HOME/.gradle"
else
  warn "GRADLE_USER_HOME definido como $guh (esperado: não definido)"
fi
if [ -d "$guh" ]; then
  ok "cache do Gradle em $guh ($(du -sh "$guh" 2>/dev/null | cut -f1))"
else
  warn "cache do Gradle ainda não existe em $guh (normal antes do primeiro build)"
fi

# ---------------------------------------------------------------------------
hdr "Processos"
ps_out=$(ps -eo pid,comm --no-headers 2>/dev/null || true)
count_of() { printf '%s\n' "$ps_out" | awk -v c="$1" '$2==c' | wc -l | tr -d ' '; }
n_java=$(count_of java)
n_ninja=$(count_of ninja)
n_clang=$(( $(count_of clang) + $(count_of clang++) + $(count_of cc1plus) ))
n_cmake=$(count_of cmake)
n_gradle=$(( n_ninja + n_clang ))

if [ "$n_gradle" -eq 0 ] && [ "$n_cmake" -eq 0 ]; then
  ok "nenhum build nativo ativo (ninja/clang/cmake ausentes)"
else
  warn "build nativo ativo: ninja=$n_ninja clang/cc1plus=$n_clang cmake=$n_cmake"
  act "Não iniciar outro build em paralelo. Ver CLAUDE.md §8."
fi
if [ "$n_java" -eq 0 ]; then
  ok "nenhum processo Java ativo (sem daemons residentes)"
else
  ok "$n_java processo(s) Java — daemons do Gradle/Kotlin são esperados e devem ser preservados"
fi

# ---------------------------------------------------------------------------
printf '\n== Resumo ==\n'
printf '  OK: %d   AVISO: %d   ERRO: %d\n' "$N_OK" "$N_WARN" "$N_ERR"

if [ "${#ACTIONS[@]}" -gt 0 ]; then
  printf '\n== AÇÕES RECOMENDADAS ==\n'
  printf '%s\n' "${ACTIONS[@]}" | sort -u | sed 's/^/  - /'
fi

if [ "$N_ERR" -gt 0 ]; then
  printf '\nResultado: ERRO — o ambiente precisa de atenção antes de builds.\n'
  exit 1
fi
printf '\nResultado: ambiente pronto para desenvolvimento incremental.\n'
exit 0
