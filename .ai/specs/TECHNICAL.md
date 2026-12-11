# Especificação técnica — Medida

**Status:** diretrizes arquiteturais e propostas; confirmar compatibilidade antes de fixar versões ou iniciar implementação.

## 1. Princípios

- Android-first, React Native com TypeScript.
- Aplicativo offline, sem backend e sem chamadas de rede.
- Motor matemático puro, independente da interface.
- Separação clara entre domínio, apresentação, preferências e navegação.
- Dependências mínimas.
- Sem gerenciamento de estado global externo.
- Sem persistência de dados de conversão.

## 2. Stack proposta

| Área | Proposta | Status |
|---|---|---|
| Runtime | Expo + React Native | Direção aprovada; versão a validar |
| Linguagem | TypeScript | Proposta técnica |
| Navegação | Expo Router | Proposta técnica |
| Componentes | React Native Paper / Material Design 3 | Proposta; compatibilidade a validar |
| Estado de conversão | `useReducer` e estado React local | Proposta |
| Preferências | AsyncStorage | Proposta |
| Localização | Expo Localization + APIs `Intl` | Proposta |
| Clipboard | Expo Clipboard | Proposta |
| Ícones | Material Community Icons ou conjunto compatível com Paper | A validar |
| Testes | Jest, jest-expo, React Native Testing Library | Proposta; versões a validar |

Não fixar números de versão por suposição. Escolher versões compatíveis com o SDK Expo selecionado e registrar a evidência da compatibilidade.

## 3. Verificações obrigatórias antes de fixar dependências

1. Confirmar versão estável atual do Expo SDK.
2. Conferir a matriz oficial Expo ↔ React Native ↔ React ↔ Node.
3. Conferir `minSdkVersion`, `compileSdkVersion` e `targetSdkVersion` efetivos.
4. Confirmar que a versão do React Native Paper funciona com a versão de React Native selecionada.
5. Confirmar compatibilidade de Expo Router, AsyncStorage, Localization e Clipboard.
6. Confirmar compatibilidade do conjunto de testes.
7. Confirmar suporte ao Android API 24 sem hacks não suportados.
8. Registrar versões instaladas no `package.json` e lockfile.

A documentação oficial deve ser consultada durante a etapa de setup; não confiar em números de versão copiados de conversas antigas.

## 4. Arquitetura lógica proposta

```text
app/
  _layout.tsx
  index.tsx
  settings.tsx

src/
  components/
  features/
    conversion/
    settings/
    localization/
  core/
    units/
    conversion/
    number-format/
    validation/
  hooks/
  theme/
  types/

assets/
__tests__/
```

A estrutura é uma orientação, não uma exigência de criar diretórios vazios. Ajustar com parcimônia se a implementação real justificar outra organização.

### Responsabilidades

- `core/units`: catálogo tipado de categorias e unidades, nomes, símbolos e definições.
- `core/conversion`: conversão matemática pura.
- `core/number-format`: parsing e formatação localizados.
- `core/validation`: validação de entrada, limites e condições físicas.
- `features/conversion`: estado e componentes da conversão.
- `features/settings`: interface e persistência das preferências.
- `features/localization`: resolução do idioma e textos.
- `theme`: temas claro/escuro e integração com Material 3.
- `app`: rotas e composição de alto nível.

O motor matemático não pode importar React, React Native, Expo ou componentes de UI.

## 5. Domínio e conversão

Representar categorias e unidades com tipos explícitos. Evitar strings soltas e fatores duplicados.

Modelo conceitual sugerido:
- categoria contém uma lista ordenada de unidades;
- cada unidade tem identificador estável, símbolo e nome localizado;
- unidades lineares podem ser convertidas por fator para uma unidade-base;
- temperatura exige transformação afim, não somente multiplicação por fator.

Unidades-base propostas:
- comprimento: metro;
- massa: quilograma;
- temperatura: Kelvin, com transformações específicas;
- volume: litro;
- velocidade: metro por segundo;
- área: metro quadrado.

Fatores e fórmulas conhecidos a considerar:
- `1 in = 0,0254 m`;
- `1 mi = 1.609,344 m`;
- `1 lb = 0,45359237 kg`;
- `1 gal US = 3,785411784 L`;
- `1 kn = 1,852 km/h`;
- `1 acre = 4.046,8564224 m²`;
- `°F = (°C × 9/5) + 32`;
- `°C = (°F − 32) × 5/9`;
- `K = °C + 273,15`.

Esses valores são referências para implementação e devem passar por auditoria de consistência, unidade e testes. Não assumir que uma abreviação ambígua identifica uma variante sem qualificação.

## 6. Parsing e formatação

- Respeitar idioma ativo (`pt-BR` ou `en`).
- `system` resolve para o idioma compatível do dispositivo; fallback deve ser definido e documentado na implementação.
- Não adivinhar localidade alternativa para texto colado.
- Tratar estados transitórios de edição separadamente de números completos.
- Não usar o texto formatado do resultado como valor interno de cálculo, exceto no comportamento de inversão expressamente definido pelo produto.
- Arredondar somente na apresentação.
- Até 8 algarismos significativos.
- Notação científica para não nulos abaixo de `10⁻⁶` ou a partir de `10¹²`.
- Validar `Number.isFinite` ou mecanismo equivalente antes de apresentar resultado.

Pontos que precisam de decisão/validação antes de concluir o motor:
- estratégia exata de parsing para separadores decimal e de milhar;
- comportamento de colagem para entradas ambíguas;
- limites máximos/mínimos de entrada por categoria;
- política de arredondamento nos casos de empate;
- tratamento de valores extremos e precisão binária;
- normalização dos zeros à esquerda e estados intermediários.

## 7. Estado da aplicação

Proposta:
- `useReducer` para o estado temporário da conversão;
- estado local para seleção de categoria, unidades e entrada;
- contexto pequeno de preferências somente se simplificar a propagação;
- nenhuma biblioteca externa de estado.

O estado temporário precisa sobreviver à navegação para Configurações e retorno. Não persistir esse estado em armazenamento permanente.

A troca de idioma deve manter o mesmo valor numérico e unidades, recalculando apenas a apresentação textual. A implementação deve evitar reinterpretar uma string já formatada sob a localidade antiga.

## 8. Persistência

Persistir somente:
- preferência de tema;
- preferência de idioma.

AsyncStorage é uma opção proposta, ainda sujeita à validação. Falha de leitura/escrita não pode impedir o uso básico: aplicar comportamento automático e manter a sessão funcional.

Não persistir conteúdo de conversão.

## 9. Navegação

Expo Router é a proposta inicial:
- rota principal;
- rota de configurações.

Preservar a tela principal em memória ao navegar para configurações, ou usar solução equivalente que cumpra o requisito de preservar a conversão temporária.

## 10. Testabilidade

- Testar o motor sem renderizar componentes.
- Injetar/parametrizar localidade quando necessário, evitando testes dependentes do idioma do host.
- Testar parsing, formatação, precisão e validações em separado.
- Testar transições do reducer.
- Testar componentes e fluxos críticos com React Native Testing Library.
- Não depender exclusivamente de snapshots.
- Testar build Android e execução em dispositivo/emulador real.

## 11. Restrições

Não adicionar:
- Redux, Zustand ou outro gerenciador externo;
- SQLite ou banco local;
- Axios, TanStack Query ou clientes de API;
- backend, autenticação ou sincronização;
- bibliotecas de rede sem necessidade funcional aprovada;
- dependências para funcionalidades fora do escopo.

## 12. Android e build

- `applicationId`: `io.github.lucasmm96.medida`.
- `minSdk`: API 24.
- Retrato prioritário; paisagem permitida.
- Produção via AAB.
- Inspecionar manifesto final, permissões, target SDK, tamanho e comportamento offline.
- Confirmar target SDK exigido pela Google Play no momento da publicação.

## 13. Versões e comandos efetivos — Fase 0

Esta seção registra o que foi **realmente criado e verificado**, não intenções. Data de referência: 2026-12-08.

### 13.1 Ambiente validado

| Item | Versão | Observação |
|---|---|---|
| Node | 24.19.0 | atende `expo@58` (`^22.13.0 \|\| ^24.3.0 \|\| ^26 \|\| >=27`) |
| npm | 12.0.2 | |
| JDK usado no build | 25.0.4.1 (JBR do Android Studio) | Expo documenta JDK 17; o JBR iniciou o Gradle sem erro |
| Gradle | 9.4.1 | fornecido pelo wrapper gerado |
| Android SDK | `%LOCALAPPDATA%\Android\Sdk` | platforms até API 37.2; build-tools 36.0.0; NDK 27.1.12297006; CMake 3.22.1 |

### 13.2 Dependências instaladas

Versões exatas instaladas, conferidas em `node_modules` e no `package-lock.json`.

Produção:

| Pacote | Versão instalada |
|---|---|
| `expo` | 58.1.1 |
| `react-native` | 0.88.1 |
| `react` | 19.3.0 |
| `react-dom` | 19.3.0 |
| `expo-router` | 58.0.34 |
| `expo-constants` | 58.0.16 |
| `expo-linking` | 58.0.17 |
| `expo-status-bar` | 58.0.5 |
| `react-native-safe-area-context` | 5.11.1 |
| `react-native-screens` | 4.30.1 |
| `react-native-paper` | 5.15.5 |

Desenvolvimento:

| Pacote | Versão instalada |
|---|---|
| `typescript` | 6.0.3 |
| `@types/react` | 19.3.x |
| `@types/jest` | 30.0.0 |
| `jest` | 30.5.2 |
| `jest-expo` | 58.0.16 |
| `@react-native/jest-preset` | 0.88.2 |
| `@testing-library/react-native` | 14.1.1 |
| `test-renderer` | 1.3.3 |
| `eslint` | 9.39.5 |
| `eslint-config-expo` | 58.0.4 |

`react-dom` é declarado explicitamente porque o Expo SDK 58 fixa `react@19.3.0`, enquanto a resolução transitiva livre trazia `react-dom@19.3.1`, que exige `react@^19.3.1` e gera conflito de peer dependency no npm.

### 13.3 Comandos efetivos

```bash
npm install                      # instala dependências
npm run typecheck                # tsc --noEmit
npm run lint                     # expo lint
npm test                         # jest
npx expo install --check         # confere alinhamento com o SDK
npx expo prebuild --platform android   # gera android/ (não versionada)
npm run android                  # expo run:android
```

Build Android direto pelo Gradle, com o ambiente do SDK:

```bash
cd android
JAVA_HOME="C:/Program Files/Android/Android Studio/jbr" \
ANDROID_HOME="C:/Users/<usuario>/AppData/Local/Android/Sdk" \
./gradlew assembleDebug
```

### 13.4 Estrutura criada

```text
app/
  _layout.tsx      # layout raiz; Stack do Expo Router
  index.tsx        # tela provisória (placeholder), sem comportamento de produto
__tests__/
  app-skeleton.test.tsx         # renderização do esqueleto
  paper-compatibility.test.tsx  # validação de compatibilidade do Paper
assets/images/     # ícones placeholder herdados do template Expo
app.json           # configuração Expo
eslint.config.js   # flat config com eslint-config-expo
jest.config.js     # preset jest-expo
tsconfig.json      # estende expo/tsconfig.base; strict
package.json / package-lock.json
```

Os diretórios previstos em §4 (`src/core`, `src/features`, `src/hooks`, `src/theme`, `src/types`, `src/components`) **ainda não existem**: são criados conforme as fases avançam.

### 13.5 Decisões de implementação tomadas

- **Continuous Native Generation (CNG).** `android/` e `ios/` são gerados por `expo prebuild` e não são versionados; `app.json` é a fonte de verdade da configuração nativa. Não há código nativo próprio.
- **Sem suporte a web.** `react-native-web` e a configuração `web` do `app.json` foram omitidos por não pertencerem ao escopo aprovado (produto Android-first) e por dependências mínimas. Reversível se necessário.
- **React Compiler desativado.** A experiência `reactCompiler` do template SDK 58 não foi habilitada: é experimental e não é exigida por nenhuma especificação.
- **`reanimated` e `worklets` são transitivos.** Não são dependências diretas; entram por `expo-router` → `react-native-drawer-layout`. Não são usados pela navegação `Stack`.

### 13.6 Problemas conhecidos

> Esta subseção descreve o ambiente **Windows**, registrado em 2026-12-08. O bloqueador do item 1 **deixou de existir** com a migração para o Linux: o build foi validado em 2026-12-11 (§14.7). Os itens 2, 3 e 4 seguem válidos; o item 2 foi ampliado por §14.8.

1. **Build Android não validado (bloqueador).** `./gradlew assembleDebug` falhou em 14m53s ao compilar o C++ do `react-native-reanimated`:
   `ninja: error: mkdir(...CSS/interpolation/operations): No such file or directory`.
   Causa: `MAX_PATH` de 260 caracteres no Windows. O diretório do objeto tem 232 caracteres e o arquivo `.o` mais profundo ~266, porque o CMake espelha o caminho absoluto do projeto duas vezes. O ninja 1.10.2 (CMake 3.22.1 do SDK) não usa o prefixo `\\?\`, então `LongPathsEnabled=1` não resolve. Decisão de correção pendente (P-014).
2. **Permissões no manifesto.** O manifesto final declara `INTERNET`, `SYSTEM_ALERT_WINDOW`, `VIBRATE`, `READ_EXTERNAL_STORAGE` (maxSdkVersion 32) e `WRITE_EXTERNAL_STORAGE` (maxSdkVersion 32). Todas vêm do template do prebuild do Expo (`@expo/config-plugins/build/plugins/withAndroidBaseMods.js:57-63`), não do código do projeto. Ver P-015.
3. **`userInterfaceStyle` sem efeito.** O prebuild avisa que `userInterfaceStyle: "automatic"` exige `expo-system-ui`, que ainda não foi instalado. Ver P-016.
4. **`expo.modules.updates.ENABLED=false`** no manifesto gerado; `expo-updates` não é dependência e não deve ser adicionado (faria verificação de rede em runtime, conflitando com D-005).

### 13.7 Manifesto Android gerado

| Item | Valor |
|---|---|
| `applicationId` | `io.github.lucasmm96.medida` |
| `namespace` | `io.github.lucasmm96.medida` |
| `minSdkVersion` | 24 |
| `targetSdkVersion` | 36 |
| `compileSdkVersion` | 36 |
| `versionCode` / `versionName` | 1 / "1.0.0" |
| `screenOrientation` | `unspecified` (retrato e paisagem permitidos) |
| `newArchEnabled` / `hermesEnabled` | `true` / `true` |

`minSdkVersion` 24 foi confirmado em `expo-modules-core/android/ExpoModulesCorePlugin.gradle:68` e em `expo-module-gradle-plugin/.../ProjectConfiguration.kt:84`, ambos com default `24`. Atende D-026 sem conflito.

> No ambiente Linux (Coder), o build efetivo passou a usar `compileSdk` **37** e `build-tools` **37.0.0** (não 36). Ver §14.

## 14. Ambiente Coder (Linux) — infraestrutura Android

Esta seção registra o setup **realmente executado e verificado** no Workspace Coder, não intenções. Ambiente: Ubuntu 26.04.1 LTS (x86_64), container Docker sobre host WSL2, usuário `coder` (sem `sudo`).

Datas de referência: §14.1 a §14.6, 2026-12-09 (instalação do ambiente). §14.7 a §14.11, 2026-12-11 (build validado, auditorias e procedimento operacional).

> **Antes de executar qualquer build Android neste ambiente, leia §14.11.** É o procedimento operacional: comandos por tipo de build, como o AGP realmente compila o código nativo, o que preserva e o que destrói caches, e as precauções para não derrubar o Workspace.

### 14.1 Ferramentas instaladas

| Ferramenta | Versão | Caminho |
|---|---|---|
| Node.js | 26.15.0 (nvm) | `/home/coder/.nvm/nvm/versions/node/v26.15.0/bin` |
| npm | 11.21.3 | idem |
| JDK (Temurin, LTS) | 17.0.21.1+2 | `/home/coder/toolchains/jdk-17.0.21.1+2` |
| Android cmdline-tools | build 17093898 | `$ANDROID_HOME/cmdline-tools/latest` |
| platform-tools | 37.0.3 | `$ANDROID_HOME/platform-tools` |
| platforms | `android-36`, `android-37.0` | `$ANDROID_HOME/platforms` |
| build-tools | `36.0.0`, `37.0.0` | `$ANDROID_HOME/build-tools` |
| NDK | 27.1.12297006 | `$ANDROID_HOME/ndk` |
| CMake (do SDK) | **3.22.1** — o efetivamente usado no build; 3.30.5 também instalado | `$ANDROID_HOME/cmake/3.22.1` |
| Ninja (do pacote CMake do SDK) | 1.10.2 (idêntico nos dois CMake instalados) | `$ANDROID_HOME/cmake/3.22.1/bin/ninja` |
| Gradle (wrapper) | 9.4.1 | `android/gradlew` |
| Android Gradle Plugin | 9.2.1 | via `@react-native/gradle-plugin` |
| Kotlin | 2.2.10 | via AGP/KGP |

Node 26.15.0 e npm 11.21.3 foram **mantidos** (decisão aprovada em 2026-12-09): o `engines` de `react-native@0.88.1` aceita `>= 26.0.0`, e o npm 11 lê o lockfile v3 sem problema. A versão 26.14.0 permanece instalada no nvm, mas não é a ativa.

O CMake usado no build foi confirmado por evidência direta em `android/app/.cxx/Debug/<hash>/arm64-v8a/CMakeCache.txt`: `CMAKE_COMMAND:INTERNAL=/home/coder/Android/Sdk/cmake/3.22.1/bin/cmake`, `CMAKE_MAKE_PROGRAM:UNINITIALIZED=$ANDROID_HOME/cmake/3.22.1/bin/ninja`, `ANDROID_NDK:UNINITIALIZED=$ANDROID_HOME/ndk/27.1.12297006`. O CMake 3.30.5 está instalado, mas não foi o selecionado. Como o ninja é 1.10.2 em ambos, a versão do ninja não muda entre os dois.

### 14.2 Variáveis de ambiente (persistentes)

Bloco marcado `# >>> medida android toolchain >>>` no topo do `~/.bashrc`, **antes** do guard de shell não interativo, para valer tanto em terminais interativos quanto em shells de login não interativos (`bash -lc`):

```
JAVA_HOME=/home/coder/toolchains/jdk-17.0.21.1+2
ANDROID_HOME=/home/coder/Android/Sdk
ANDROID_SDK_ROOT=/home/coder/Android/Sdk
PATH += $JAVA_HOME/bin : $ANDROID_HOME/cmdline-tools/latest/bin : $ANDROID_HOME/platform-tools
```

Evidência: `bash -lc 'java -version'` → `openjdk version "17.0.21.1"`; `bash -lc 'which sdkmanager'` → `$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager`.

### 14.3 Comandos de instalação (reprodutível, sem `sudo`)

```bash
# JDK 17 (Temurin LTS)
curl -L -o /tmp/jdk.tgz "https://api.adoptium.net/v3/binary/latest/17/ga/linux/x64/jdk/hotspot/normal/eclipse"
mkdir -p ~/toolchains && tar -xzf /tmp/jdk.tgz -C ~/toolchains

# cmdline-tools
curl -L -o /tmp/clt.zip "https://dl.google.com/android/repository/commandlinetools-linux-17093898_latest.zip"
mkdir -p ~/Android/Sdk/cmdline-tools/latest
unzip -q /tmp/clt.zip -d /tmp/clt && cp -a /tmp/clt/cmdline-tools/. ~/Android/Sdk/cmdline-tools/latest/

# componentes do SDK (licenças já aceitas por padrão nesta versão da CLI)
sdkmanager --install "platform-tools" "platforms;android-36" "platforms;android-37.0" \
  "build-tools;36.0.0" "build-tools;37.0.0" "ndk;27.1.12297006" "cmake;3.30.5"
```

Nota: o CMake **3.22.1** também está instalado e foi o efetivamente selecionado pelo build — ver §14.1 e §14.5. A origem da instalação do 3.22.1 não foi determinada.

### 14.4 Comandos de validação

```bash
java -version                          # 17.0.21.1
sdkmanager --list_installed            # componentes instalados
cd android && ./gradlew --version      # Gradle 9.4.1 / Launcher JVM 17.0.21.1
./gradlew help                         # imprime "[ExpoRootProject] Using the following versions"
```

### 14.5 Versões efetivas do build (`ExpoRootProject`)

Saída real do Gradle (`./gradlew help`), reconfirmada em 2026-12-11:

```
[ExpoRootProject] Using the following versions:
  - buildTools:  37.0.0
  - minSdk:      24
  - compileSdk:  37
  - targetSdk:   36
  - ndk:         27.1.12297006
  - kotlin:      2.2.10
  - ksp:         2.2.10-2.0.2
```

`compileSdk` **37** e `buildTools` **37.0.0** são, portanto, os valores efetivos no ambiente Linux — não 36, como no ambiente Windows (§13.7).

O Gradle também emite, sem falhar, o aviso: `The Kotlin Gradle plugin used by this build is 2.2.10, but the version catalog declares 2.2.0. Using the plugin version.` O KGP efetivo é 2.2.10.

Os defaults do plugin `expo-root-project` (`node_modules/expo-modules-autolinking/android/expo-gradle-plugin/.../ExpoRootProjectPlugin.kt:202-208`) são buildTools 37.0.0, compileSdk 37, targetSdk 36, minSdk 24, ndkVersion 27.1.12297006 — sobrescrevíveis pelo version catalog. O NDK efetivo (27.1.12297006) é o pin de `react-native@0.88.1`.

### 14.6 Particularidades do Workspace Coder

- Container Docker sobre host WSL2; ferramentas do Windows hospedeiro **não** estão acessíveis dentro do container.
- Recursos: 7,6 GiB de memória, 12 vCPU, `/dev/shm` de 64 MB, ~924 GB de disco livre.
- Emulador Android **não** é instalado no container; será executado no Windows hospedeiro.
- Persistência: instalações ficam em `$HOME` (volume `/dev/sdc`, ext4). Sobrevivem a reinício do container, mas **não** a recriação do Workspace, que depende da imagem/template do Coder. Incorporar JDK/SDK à imagem do template é uma recomendação separada, ainda não implementada.

### 14.7 Estado do build Android

**Validado.** Duas execuções de `assembleDebug` em 2026-12-11, no diretório `android/`, com o ambiente de §14.2. A segunda é a autoritativa: foi feita depois das decisões T-008 a T-011 (permissões bloqueadas, `allowBackup=false` e dependências alinhadas ao SDK 58).

#### 14.7.1 Execução final (autoritativa)

Comando executado, com a intenção de limitar a concorrência e reduzir o pico de memória:

```bash
CMAKE_BUILD_PARALLEL_LEVEL=4 ./gradlew assembleDebug --max-workers=4 --console=plain
```

> **Correção posterior, 2026-12-11:** `CMAKE_BUILD_PARALLEL_LEVEL` **não tem efeito neste caminho**. O AGP invoca o `ninja` diretamente, sem `-j`, e essa variável só é lida pelo modo `cmake --build`. Ver §14.11.3. O comando fica preservado como registro do que foi realmente executado.

```
BUILD SUCCESSFUL in 9m 32s
459 actionable tasks: 89 executed, 370 up-to-date
```

| Item | Valor |
|---|---|
| Código de saída | `0` |
| Duração | 9m32s (573 s de tempo de parede medido) |
| Tarefas | 459: 89 executadas, 370 já atualizadas |
| Erros no log | nenhum |
| APK | `android/app/build/outputs/apk/debug/app-debug.apk` |
| Tamanho | 245.468.697 bytes (~234 MiB) |
| SHA-256 | `6957d2e38f47824a773eb0cabd782ceab134b581d910d9363846483ba00b02fd` |
| Conteúdo | 96 bibliotecas nativas, 20 `classes*.dex` |
| ABIs | `arm64-v8a`, `armeabi-v7a`, `x86`, `x86_64` |
| `applicationId` | `io.github.lucasmm96.medida` |
| `versionCode` / `versionName` | 1 / `1.0.0` |
| `compileSdkVersion` | **37** |
| `targetSdkVersion` | **36** |
| `minSdk` | **24** |
| `allowBackup` | **`false`** |

`compileSdk`, `targetSdk`, `minSdk` e `allowBackup` foram lidos do próprio APK (`aapt2 dump badging` e `aapt2 dump xmltree --file AndroidManifest.xml`), não do código-fonte. Integridade verificada com `unzip -t`: *No errors detected*.

Avisos, nenhum deles erro: recursos obsoletos do Gradle 9 (incompatibilidade futura com o Gradle 10; relatório em `android/build/reports/problems/problems-report.html`) e `w: Detected multiple Kotlin daemon sessions`.

**Recursos durante a execução** — memória amostrada a cada 5 s como soma de RSS dos processos do build (Gradle daemon, Kotlin daemon, `ninja`, `clang`, `ld.lld`), 113 amostras:

| Métrica | Valor |
|---|---|
| Pico | **8.271 MB** (~8,1 GiB), no início da fase de compilação nativa |
| Mediana | 4.143 MB |
| Swap em uso ao final | **1.468 MB** |
| Disco | 912 GB → 903 GB livres (**−9 GB**) |
| Heap máximo do Gradle | `-Xmx2048m -XX:MaxMetaspaceSize=512m` (`android/gradle.properties`) |

É soma de RSS, que conta páginas compartilhadas mais de uma vez: trata-se de limite superior, não de consumo exclusivo. O pico excede a RAM total da máquina (7.787 MB), o que confirma o uso de swap.

**Limitação observada: a limitação de concorrência não conteve o pico.** `--max-workers=4` restringe a concorrência **entre tarefas** do Gradle, mas não a paralelização **interna** de cada invocação de Ninja/Clang. O pico desta execução (8.271 MB) ficou acima do pico da execução anterior (6.818 MB, §14.7.2), mesmo com o limite aplicado.

A comparação não é direta: esta execução partiu de `node_modules` frio — o `npm ci` exigido pela validação havia apagado todos os caches nativos — e recompilou `react-native-reanimated`, `react-native-screens`, `expo-modules-core`, `react-native-gesture-handler` e o módulo `app` do zero, enquanto a anterior estava morna. Ainda assim, o efeito pretendido não se confirmou. A alternativa de restringir o conjunto de ABIs foi investigada e testada em seguida — ver §14.11.

#### 14.7.2 Execução anterior (linha de base, mesma data)

Antes das decisões T-008 a T-011, com as cinco permissões herdadas presentes e as dependências ainda desalinhadas:

```bash
./gradlew assembleDebug
```

```
BUILD SUCCESSFUL in 8m 22s
460 actionable tasks: 86 executed, 374 up-to-date
```

| Item | Valor |
|---|---|
| Código de saída | `0` |
| Duração | 8m22s (503 s) |
| APK | `android/app/build/outputs/apk/debug/app-debug.apk` |
| Tamanho | 245.419.433 bytes |
| SHA-256 | `c22b67053bcff3f31527ff3ee5367206e128c26be73dbbbb871f9bba7e503fd0` |
| Pico de memória | 6.818 MB (mediana 3.811 MB) |

Foi um build **morno**: 374 das 460 tarefas já estavam atualizadas. O APK desta execução foi substituído pela execução final e não existe mais em disco.

#### 14.7.3 Limitações do resultado

- valida apenas a variante **`debug`**; o build de **release**/produção (R8, minificação, AAB) **não** foi executado;
- valida compilação e empacotamento, **não** a execução em dispositivo ou emulador — não há emulador, system-image, `adb` com dispositivo conectado nem `/dev/kvm` no container (§14.6);
- a execução final foi **fria** em relação a `node_modules`, mas ainda assim reaproveitou caches do Gradle em `~/.gradle`.

### 14.8 Permissões e backup — auditoria e estado final

#### 14.8.1 O que a auditoria encontrou

Auditoria executada em 2026-12-11 sobre o APK `debug` e sobre os relatórios de merge (`android/app/build/outputs/logs/manifest-merger-{debug,release}-report.txt`), que registram a origem de cada entrada. Encontrou **cinco permissões herdadas do template base do Expo**, desnecessárias para o Medida, presentes em **todas** as variantes:

| Permissão | Origem | Necessidade para o Medida |
|---|---|---|
| `INTERNET` | template base do Expo | **Desnecessária** — D-005 exige operação offline |
| `SYSTEM_ALERT_WINDOW` | template base do Expo | **Desnecessária e sensível** — desenhar sobre outros apps; permissão restrita na Google Play |
| `VIBRATE` | template base do Expo | **Desnecessária** — nenhuma vibração no escopo aprovado |
| `READ_EXTERNAL_STORAGE` (`maxSdkVersion` 32) | template base do Expo | **Desnecessária** — o app não lê arquivos |
| `WRITE_EXTERNAL_STORAGE` (`maxSdkVersion` 32) | template base do Expo | **Desnecessária** — o app não grava arquivos |

As cinco vêm de `getAndroidManifestTemplate()` em `node_modules/@expo/config-plugins/build/plugins/withAndroidBaseMods.js`, que as marca explicitamente como opcionais: `<!-- OPTIONAL PERMISSIONS, REMOVE WHATEVER YOU DO NOT NEED -->`. Nenhuma é declarada pelo código do projeto, que não possui código nativo próprio (§13.5). `INTERNET`, `READ_EXTERNAL_STORAGE` e `WRITE_EXTERNAL_STORAGE` eram também reafirmadas pelo manifesto de `expo.modules.filesystem`.

Além disso, `android:allowBackup` estava efetivamente em `true`: o template do Expo declara `false`, mas `@expo/config-plugins/build/android/AllowBackup.js:37` aplica `config.android?.allowBackup ?? true` e `app.json` não definia a chave. Os dados do app (futuramente as preferências de tema e idioma em AsyncStorage) ficavam elegíveis para backup automático e para extração via `adb backup`.

#### 14.8.2 O que foi aplicado

Conforme T-008, T-009 e T-010, a configuração foi feita **na fonte Expo** (`app.json`), não por edição de arquivos gerados:

```json
"android": {
  "allowBackup": false,
  "blockedPermissions": [
    "android.permission.INTERNET",
    "android.permission.SYSTEM_ALERT_WINDOW",
    "android.permission.VIBRATE",
    "android.permission.READ_EXTERNAL_STORAGE",
    "android.permission.WRITE_EXTERNAL_STORAGE"
  ]
}
```

`blockedPermissions` escreve `tools:node="remove"` no manifesto principal (`withBlockedPermissions` → `withAndroidManifest` → `ensureBlockedPermission`, que remove a entrada simples existente antes de inserir a marcada).

#### 14.8.3 Permissões efetivas por variante (verificado)

Lidas dos manifestos mesclados finais e confirmadas no APK `debug` com `aapt2 dump permissions`:

| Permissão | `debug` | `release` |
|---|:--:|:--:|
| `INTERNET` | ausente | ausente |
| `VIBRATE` | ausente | ausente |
| `READ_EXTERNAL_STORAGE` | ausente | ausente |
| `WRITE_EXTERNAL_STORAGE` | ausente | ausente |
| `SYSTEM_ALERT_WINDOW` | **presente** | ausente |
| `ACCESS_LOCAL_NETWORK` | presente | ausente |
| `io.github.lucasmm96.medida.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION` | presente | presente |
| `android:allowBackup` | `false` | `false` |

O manifesto de **release** fica apenas com a permissão interna do AndroidX. Quatro das cinco permissões bloqueadas sumiram das duas variantes; `SYSTEM_ALERT_WINDOW` sobrevive em `debug` pelas razões de §14.8.4.

#### 14.8.4 `SYSTEM_ALERT_WINDOW` na variante `debug`

Permanece presente apenas em `debug` e `debugOptimized`. Rastreada por todos os estágios de merge: está em **todos** os estágios de `debug` e em **nenhum** de `release`.

Duas fontes, ambas exclusivas de desenvolvimento:

1. `app/src/debug/AndroidManifest.xml:4` e `app/src/debugOptimized/AndroidManifest.xml:4` — gerados pelo `expo prebuild` a partir do template bare do Expo. Declaram a permissão **sem** marcador de remoção e pertencem ao *source set* do buildType, cuja prioridade de merge é maior que a do `main`.
2. `node_modules/react-native/ReactAndroid/src/debug/AndroidManifest.xml:8` — o próprio React Native, com o comentário *"used only by Gradle to configure debug-only capabilities for React Native Apps"*. O relatório do merger registra esta ocorrência como **`REJECTED`** pelo `tools:node="remove"`.

`blockedPermissions` grava a remoção **apenas no manifesto principal**, que não alcança a declaração independente do source set de debug. *Qual das duas fontes é a ocorrência sobrevivente é inferência a partir do `REJECTED` da AAR do React Native — o blame report do estágio intermediário aponta para `main:4`.*

**A permissão é usada pelo React Native:** `DebugOverlayController.kt:63,82` chama `Settings.canDrawOverlays(context)`, exatamente a capacidade de `SYSTEM_ALERT_WINDOW`, para desenhar o overlay de erro de desenvolvimento. Por ser exclusiva de desenvolvimento e ter uso legítimo pelo React Native, **não foi removida à força** (T-009) e nenhum arquivo gerado foi editado manualmente.

#### 14.8.5 Outros itens do manifesto inspecionados

- `<queries>` com intent `VIEW` + `BROWSABLE` + `https`: **não é permissão**. É exigido pela API `Linking`/Expo Router para consultar navegadores; inócuo para a operação offline.
- `android:enableOnBackInvokedCallback="false"`: coerente com `predictiveBackGestureEnabled: false` em `app.json`.
- `expo.modules.updates.ENABLED=false`: `expo-updates` não é dependência e não está instalado em `node_modules`. Nenhum mecanismo de atualização por rede está ativo.
- `screenOrientation="unspecified"` na `MainActivity`: atende D-027 (retrato prioritário, paisagem permitida).

### 14.9 Alinhamento de dependências ao SDK 58

`npx expo install --check`, executado em 2026-12-11, acusou cinco pacotes abaixo da versão esperada pelo SDK 58 instalado. São atualizações de patch publicadas depois do setup de 2026-12-08, quando a verificação apontava alinhamento total.

Resolvido conforme T-011, com `npx expo install` e apenas os cinco pacotes aprovados:

| Pacote | Antes | Depois |
|---|---|---|
| `expo` | 58.1.1 | **58.1.2** |
| `expo-router` | 58.0.34 | **58.0.35** |
| `expo-status-bar` | 58.0.5 | **58.0.6** |
| `react-native` | 0.88.1 | **0.88.2** |
| `react-native-screens` | 4.30.1 | **4.31.0** |

Nenhum outro pacote foi atualizado. `npx expo install --check` passa a responder *"Dependencies are up to date"*, e `npm ci` instala a partir do lockfile atualizado sem divergência. O build `debug` de §14.7.1 foi produzido com estas versões.

Efeito colateral do mecanismo oficial: `npx expo install` acrescentou `"expo-status-bar"` ao array `plugins` do `app.json`. Verificou-se que o plugin é **inerte sem props** — `withStatusBar` chama `resolveProps(undefined)`, que retorna `undefined` e devolve a configuração inalterada — e nenhuma entrada correspondente aparece no projeto gerado. A entrada foi mantida por ser saída do mecanismo oficial; pode ser removida se preferível.

**Não** foi tocado o par `reanimated`/`worklets`, que permanece transitivo (§13.5).

### 14.10 Verificações de qualidade

Executadas em 2026-12-11, sobre o estado atual do repositório, após o alinhamento de dependências:

| Comando | Resultado |
|---|---|
| `npm ci` | concluído; lockfile em sincronia com `package.json` |
| `npx expo install --check` | *Dependencies are up to date* |
| `npm run typecheck` (`tsc --noEmit`) | sem erros |
| `npm run lint` (`expo lint`) | sem erros |
| `npm test` (`jest`) | 2 suítes, 2 testes, todos passando (2,3 s) |
| `npx expo prebuild --platform android` | concluído; `android/` regenerada |
| `./gradlew :app:processDebugManifest :app:processReleaseManifest` | concluído; manifestos mesclados das duas variantes para auditoria |
| `./gradlew assembleDebug` | **`BUILD SUCCESSFUL`** — §14.7.1 |

O `prebuild` emitiu o aviso conhecido de P-016: `android: userInterfaceStyle: Install expo-system-ui in your project to enable this feature.`

O código do projeto contém apenas `app/_layout.tsx` (Stack do Expo Router) e `app/index.tsx` (tela provisória sem comportamento de produto), além de `__tests__/app-skeleton.test.tsx` e `__tests__/paper-compatibility.test.tsx`. O diretório `src/` de §4 ainda não existe e `app/settings.tsx` não foi criado. Não há catálogo de unidades, fatores de conversão, parsing, formatação nem interface de conversão implementados.

### 14.11 Builds Android — procedimento operacional

Esta subseção é a referência operacional para compilar o app no ambiente Coder. Registra o que foi **apurado e medido**, não recomendações genéricas. Nenhuma configuração persistente de ABI foi implementada: a restrição é feita por parâmetro de linha de comando.

#### 14.11.1 Comandos por tipo de build

Todos a partir de `android/`.

**Build cotidiano — aparelho físico ARM64**

```bash
cd android
./gradlew :app:assembleDebug \
  -PreactNativeArchitectures=arm64-v8a \
  --max-workers=2 \
  --console=plain
```

**Build para emulador x86_64** — o emulador roda no Windows hospedeiro, que é x86_64:

```bash
cd android
./gradlew :app:assembleDebug \
  -PreactNativeArchitectures=x86_64 \
  --max-workers=2 \
  --console=plain
```

**Build completo — quatro ABIs.** Usar antes de release, de marco de fase e sempre que for preciso cobrir `armeabi-v7a` e `x86`:

```bash
cd android
./gradlew :app:assembleDebug --console=plain
```

**Release — quatro ABIs**, salvo decisão posterior em contrário:

```bash
cd android
./gradlew :app:bundleRelease --console=plain
```

Duas ressalvas sobre o release: **nunca foi executado neste ambiente**, e o `buildTypes.release` assina com a **keystore de debug** (herança do template Expo, em `android/app/build.gradle`). Serve para validação local; a assinatura real pertence à Fase 5.

O APK sai em `android/app/build/outputs/apk/debug/app-debug.apk`; o AAB, em `android/app/build/outputs/bundle/release/`.

#### 14.11.2 `-PreactNativeArchitectures` — escopo e limites

- **É temporário.** Vale **somente para aquela invocação**. Um build de release executado sem o parâmetro usa o valor de `gradle.properties` (quatro ABIs). Por construção, não há como vazar para o release.
- **Não editar `android/gradle.properties`.** O arquivo é **gerado** por `expo prebuild` e não é versionado; a linha `reactNativeArchitectures=armeabi-v7a,arm64-v8a,x86,x86_64` se perde na próxima geração. Qualquer restrição permanente teria de passar por `app.json` ou por config plugin, e isso é decisão separada, ainda não aprovada.
- **Precedência.** `-P` tem a maior prioridade entre as fontes de propriedades do Gradle, acima de `gradle.properties` (documentação oficial do Gradle).
- **Alcance.** A propriedade é lida por todos os módulos nativos: `expo-modules-core` (`build.gradle:70`, aplicada na 204), `react-native-screens` (`112`/`151`), `react-native-gesture-handler` (`142`/`182`), `react-native-reanimated` (`build.gradle.kts:156`/`225`), `react-native-worklets` (`148`/`218`) e o módulo `app`, via plugin `com.facebook.react` (`NdkConfiguratorUtils.kt:58-62` → `defaultConfig.ndk.abiFilters`). Sem a propriedade, todas usam o mesmo fallback: as quatro ABIs.
- **Efeito.** Restringe compilação **e** empacotamento. No teste de `arm64-v8a`: 24 bibliotecas nativas no APK contra 96 nas quatro ABIs, e `native-code: 'arm64-v8a'` no `aapt2 dump badging`.

#### 14.11.3 Como o AGP executa a compilação nativa

Apurado lendo o comando que o **próprio AGP grava** em `android/app/build/intermediates/cxx/<Variante>/<hash>/logs/<abi>/build_command_<alvo>`:

```
/home/coder/Android/Sdk/cmake/3.22.1/bin/ninja -C <buildDir> <alvo>
```

Consequências, todas verificadas:

- **O AGP invoca o `ninja` diretamente, sem argumento `-j`.** Não usa `cmake --build`.
- **O ninja usa o paralelismo próprio.** Nesta máquina, o `ninja --help` informa `-j N ... [default=14 on this system]` — **14 jobs por invocação**, num host de 12 vCPU.
- **`--max-workers=N` não limita os processos do ninja.** Restringe a concorrência **entre tarefas** do Gradle, não a paralelização **interna** de cada invocação.
- **`CMAKE_BUILD_PARALLEL_LEVEL` não controla essa invocação.** A documentação do CMake é explícita: a variável só se aplica ao modo `cmake --build`. Como o AGP chama o ninja diretamente, ela é ignorada. Era por isso que o build de §14.7.1 não teve o pico contido.
- **Várias tarefas nativas podem rodar ao mesmo tempo**, multiplicando a concorrência. Com `--max-workers=4` e 14 jobs por ninja, o teto teórico era ~56 compiladores simultâneos.
- **Não existe knob suportado no AGP para isso.** `CoreExternalNativeNinjaOptions` expõe apenas `abiFilters`, `arguments`, `cFlags`, `cppFlags` e `targets`. A DSL `ndk { jobs }` existe (`NdkOptions.jobs`), mas mapeia para `CommandLineArgument$NdkBuildJobs` — o caminho legado **ndk-build**, não CMake. Há uma propriedade interna `ninja.arguments` em `externalNativeExperimentalProperties`, não documentada e não suportada.

**A única alavanca real e suportada é reduzir o número de ABIs**, porque cada ABI é uma configuração CMake e uma invocação de ninja separadas. Isso reduz o número de configurações nativas envolvidas — mas ver §14.11.7.

#### 14.11.4 Caches: incremental × frio

**Trocar o conjunto de ABIs preserva os caches.** O arquivo `android/app/.cxx/<Variante>/<hash>/hash_key.txt`, escrito pelo AGP, declara textualmente:

> `- $ABI is the ABI to be built with. The specific value doesn't contribute to the value of the hash.`

O hash de configuração normaliza o ABI e **não inclui a lista de ABIs**. Restringir `reactNativeArchitectures` **não muda o diretório `<hash>`**. Cada ABI tem seu subdiretório e sua tarefa Gradle própria (`buildCMakeDebug[<abi>]`), então alternar entre builds de 1 e de 4 ABIs recompila apenas as ABIs ausentes. Isso foi **confirmado na prática**: no teste de `arm64-v8a`, todas as invocações de ninja responderam `no work to do` e nenhum processo `clang` chegou a existir.

**O que provoca recompilação fria:**

| Ação | Efeito |
|---|---|
| `npm ci` | Apaga `node_modules`, incluindo os `.cxx` e `build/` nativos de cada módulo |
| `npx expo prebuild` | Limpa e regenera `android/` por inteiro, incluindo `android/app/.cxx` |
| Apagar `.cxx` ou `build/` | Recompilação nativa completa |

**Não executar essas ações por rotina.** Elas são necessárias em situações específicas (mudança de dependências, mudança de configuração nativa), não como passo de build. O build de §14.7.1 foi frio exatamente porque um `npm ci` havia precedido.

#### 14.11.5 Procedimento de segurança operacional

O Workspace tem **7,6 GiB de RAM** e um build nativo de quatro ABIs já chegou a **8,3 GB de RSS agregado com swap acionado**. Siga a sequência antes de qualquer build pesado.

**Antes de iniciar**

1. Confirmar que **não há outro build ativo**: nenhum `GradleDaemon` ocupado, nenhum `ninja`/`clang`/`cmake` em execução. Nunca iniciar um build sobre outro.
2. Registrar memória disponível, swap em uso e espaço livre em disco (`free -m`, `swapon --show`, `df -h /home/coder`).
3. Considerar `./gradlew --stop` para liberar daemons residentes — **somente quando não houver build ativo**. O daemon residente consome ~1,1–1,5 GB de RSS; o `--stop` também costuma liberar swap.

**Durante**

4. Não executar outras tarefas pesadas em paralelo.
5. Para builds demorados, usar **execução supervisionada em segundo plano**, com:
   - processo persistente independente da sessão interativa (`setsid` + `nohup`, não `&` isolado);
   - log de stdout/stderr em arquivo **fora do repositório**;
   - registro do **PID** e do **código de saída** em arquivo;
   - amostragem periódica de memória, swap, disco e contagem de processos nativos.
6. Monitorar até a conclusão. Em pressão crítica de memória ou risco de reinício do Workspace, interromper de forma controlada.

**Depois**

7. **Não considerar a ausência de erro no terminal como evidência de sucesso.** Conferir o **código de saída** e o **artefato produzido**: existência do APK, `unzip -t` para integridade, ABIs presentes, `applicationId`, SDKs, tamanho e SHA-256.
8. Se o Workspace reiniciar ou o processo for interrompido, **não reiniciar o build automaticamente**: investigar o processo antes, conforme o item 1.

**Validação do artefato**

```bash
APK=android/app/build/outputs/apk/debug/app-debug.apk
unzip -t "$APK"                                                  # integridade
unzip -l "$APK" | grep 'lib/' | cut -d/ -f2 | sort -u            # ABIs presentes
"$ANDROID_HOME/build-tools/37.0.0/aapt2" dump badging "$APK"     # applicationId, versão, SDKs
sha256sum "$APK"
```

#### 14.11.6 Evidências medidas

Duas execuções, ambas em 2026-12-11. **Os números não são comparáveis entre si** — ver a advertência abaixo.

| Indicador | Build 4 ABIs (§14.7.1) | Teste `arm64-v8a` |
|---|---:|---:|
| ABIs | 4 | 1 |
| Duração | 9min32s | 35s |
| Pico de RSS agregado | 8.271 MB | 1.149 MB |
| Swap em uso ao final | 1.468 MB | 597 MB (partiu de 600 MB) |
| Tamanho do APK | 245.468.697 bytes | 78.425.449 bytes |
| Bibliotecas nativas no APK | 96 | 24 |
| Código de saída | 0 | 0 |
| Natureza | **fria** em `node_modules` | **totalmente incremental** |

APK do teste de uma ABI: SHA-256 `d0b3d8dfb57b01aea21147c08b96febcd3921d6430a670ae78777d4ba9a08216`, íntegro (`unzip -t`), `applicationId` `io.github.lucasmm96.medida`, `versionCode` 1, `versionName` `1.0.0`, `compileSdk` 37, `targetSdk` 36, `minSdk` 24, `allowBackup` `false`, permissões inalteradas em relação a §14.8.3.

> **Não comparar essas duas linhas como prova de que restringir a ABI reduz memória ou tempo.** Um build foi **frio** e o outro **inteiramente incremental** — no teste de uma ABI, todas as invocações de ninja responderam `no work to do` e nenhum `clang` executou. A diferença de 9min32s → 35s e de 8.271 MB → 1.149 MB reflete a diferença **frio × morno**, não a diferença **4 ABIs × 1 ABI**.

O que **está** medido e é atribuível à restrição de ABI: o tamanho do APK (245,5 MB → 78,4 MB, cerca de um terço) e a contagem de bibliotecas nativas (96 → 24), ambos por efeito direto no empacotamento.

O pico de RSS agregado é **soma de RSS**, que conta páginas compartilhadas mais de uma vez: é limite superior, não consumo exclusivo.

#### 14.11.7 Lacuna de evidência

**O ganho de memória e de tempo de uma ABI em compilação fria continua sendo hipótese, não resultado medido.** O mecanismo pelo qual deveria haver ganho é sólido (§14.11.3: cada ABI é uma configuração CMake e uma invocação de `ninja -j 14` separadas), mas não foi medido.

Medir exige um build frio de uma ABI — o que significa `expo prebuild` ou remoção de diretórios `.cxx`, ações que destroem caches e não devem ser feitas sem autorização explícita. **A lacuna fica registrada e não deve ser preenchida por inferência.**

Enquanto isso, a restrição de ABI é justificável pelos ganhos **medidos** de tamanho de APK e tempo de instalação/transferência via `adb` — não por uma promessa de economia de memória.

## 15. Motor de conversão — Fase 1

Esta seção registra o que foi **implementado e verificado**, não intenções. Data de referência: 2026-12-11.

### 15.1 Estrutura criada

```text
src/core/
  index.ts                    API pública do motor
  locale.ts                   LocaleId ('pt-BR' | 'en') e separadores de cada idioma
  units/
    types.ts                  CategoryId, Unit (LinearUnit | AffineUnit), Category
    catalog.ts                as 33 unidades, fatores, pares padrão, buscas
  conversion/
    convert.ts                toBase, fromBase, convert
    convert-input.ts          convertInput: texto digitado → resultado
  validation/
    validation.ts             sinal, zero absoluto, finitude
  number-format/
    parse.ts                  parseNumber, normalizeInputText
    format.ts                 roundForDisplay, formatNumber, formatPlainNumber,
                              formatValueWithUnit, usesScientificNotation
__tests__/core/               nove suítes (ver §15.6)
```

1.089 linhas em `src/core`. Nenhum arquivo de `src/core` importa React, React Native, Expo ou UI: **todos os imports são relativos**. A restrição é imposta por `no-restricted-imports` no `eslint.config.js`, com escopo em `src/core/**/*.ts`.

### 15.2 Modelo de domínio

- Categoria contém uma lista **ordenada** de unidades e o par padrão (PRODUCT.md §3 e §4).
- Unidades lineares: `base = value × factorToBase`.
- Temperatura: transformação afim com **inclinação racional**, não um `scale` já dividido:

```text
base  = ((value − referenceValue) × scaleNumerator) / scaleDenominator + referenceBase
value = ((base − referenceBase) × scaleDenominator) / scaleNumerator + referenceValue
```

Unidades-base: metro, quilograma, kelvin, litro, metro por segundo, metro quadrado.

**Por que a inclinação é racional — medido.** Comparado contra aritmética racional exata (BigInt), em 2.001 entradas decimais de −460 °F a 940 °F:

| Forma | Acerta o valor exato | Fica mais perto do exato |
|---|---:|---:|
| `((v − 32) × 5) / 9` | 969 | 242 |
| `(v − 32) × (5 / 9)` | 943 | 97 |

Em K → °F a diferença é maior: 866 contra 621. A multiplicação precisa vir antes da divisão. O mesmo cuidado é o motivo de o catálogo **não** derivar fatores por multiplicação — `12 * 0.0254` resulta em 0,30479999999999996 e `3 * 0.3048` em 0,9144000000000001, enquanto as definições exatas são 0,3048 e 0,9144. Onde a definição é uma dízima (km/h e nó), o fator é a divisão de inteiros exatos (`1000 / 3600`, `1852 / 3600`), verificada idêntica a `5 / 18` e `463 / 900`.

### 15.3 Consistência do catálogo

Os fatores são verificados por **relações independentes** entre unidades (12 polegadas por pé, 5.280 pés por milha, 128 onças fluidas por galão, 43.560 pés quadrados por acre, 100 hectares por quilômetro quadrado), não pela repetição dos literais declarados. Das 25 relações verificadas, 22 são exatas em `double`; três diferem em 1 a 2 ulp, por passarem duas vezes pela unidade-base:

| Relação | Resultado | Esperado |
|---|---|---|
| 1 ft → in | 12.000000000000002 | 12 |
| 1 g → mg | 1000.0000000000001 | 1000 |
| 1 mph → km/h | 1.6093439999999999 | 1,609344 |

As três **apresentam-se corretamente** com 8 algarismos significativos (`12`, `1.000`, `1,609344`), que é o comportamento exigido por PRODUCT.md §6: arredondar somente na apresentação.

### 15.4 Precisão e tolerâncias (P-006)

Implementado conforme PRODUCT.md §6 e TECHNICAL.md §5: `double` IEEE-754 em precisão plena, sem arredondamento de valores intermediários. `convert` percorre a unidade-base e arredonda no máximo duas vezes; o arredondamento de apresentação ocorre apenas em `formatNumber`, uma única vez, por `toExponential(7)` — que arredonda a expansão decimal exata do `double`, sem arredondamento duplo.

Tolerâncias usadas nos testes (`__tests__/core/tolerance.ts`), **por classe de conversão**:

| Classe | Tolerância | Motivo |
|---|---|---|
| Linear | relativa `1e-12` | o erro é proporcional ao valor |
| Temperatura | relativa `1e-12` com piso absoluto `1e-9` | o intermediário em ~273 K causa cancelamento catastrófico perto do zero em °F |

O piso absoluto é necessário e foi **medido**: `1e-6 °F` convertido para °C e de volta difere do original em ~9,6e-15 absolutos — irrelevante em valor absoluto, mas ~9,6e-9 em termos relativos, o que reprovaria uma tolerância puramente relativa de `1e-12`.

> Os **valores** das tolerâncias foram propostos em 2026-12-11 e aguardam ratificação (P-006). A estratégia — `double`, sem arredondamento intermediário, tolerâncias por classe — é a já aprovada em PRODUCT.md §6.

### 15.5 Parsing, formatação e limites

Regras aprovadas em 2026-12-11 (T-012 a T-017):

- **Estrito.** O separador de milhar só vale em posição de agrupamento (primeiro grupo de 1 a 3 dígitos, seguintes com exatamente 3). `1.23` é inválido em pt-BR; `1.234` é 1234 em pt-BR e 1,234 em en. A localidade ativa nunca é inferida do texto (D-031).
- **Estados transitórios.** `-` isolado e separador decimal sem dígitos depois (`1,`) são `incomplete`: não geram resultado nem erro. Vazio é `empty`. Texto fora da gramática da localidade é `invalid`.
- **Sinais aceitos.** Hífen ASCII e o sinal de menos tipográfico (U+2212), porque o controle `+/−` de temperatura (PRODUCT.md §5.2) pode inserir o segundo. O parser nunca aceita `+`.
- **Notação científica na entrada é recusada** (T-017). Consequência: a inversão (D-017) não pode reusar o texto em notação científica; `formatPlainNumber` oferece a forma decimal equivalente, que o parser relê como o mesmo valor arredondado — invariante testada.
- **Limites.** Sem teto artificial de magnitude (T-013). São recusados negativos fora de temperatura (D-016), temperatura abaixo do zero absoluto — comparado sem tolerância, pois o modelo afim devolve exatamente 0 K em −273,15 °C e −459,67 °F — e qualquer entrada ou resultado não finito.
- **Zeros à esquerda.** Mantidos na digitação e normalizados ao perder foco (D-032), sem arredondar nem reagrupar. `,5` e `0.001` ficam inalterados: no primeiro a parte inteira é vazia e no segundo há agrupamento, casos em que remover zeros quebraria a forma.
- **Notação científica na apresentação** (T-016): `1,2345679 × 10⁻⁷`. A escolha entre forma decimal e científica é feita sobre o valor **já arredondado**, o que faz `999999999999,9` ser apresentado como `1 × 10¹²`.

### 15.6 Verificações executadas

Executadas em 2026-12-11, sobre o estado descrito acima:

| Comando | Resultado |
|---|---|
| `npm run typecheck` (`tsc --noEmit`) | sem erros |
| `npm run lint` (`expo lint`) | sem erros |
| `npm test` (`jest`) | **11 suítes, 109 testes, todos passando** (1,4 s) |

Cobertura das nove suítes de `__tests__/core/`:

| Suíte | Cobre |
|---|---|
| `catalog.test.ts` | categorias, as 33 unidades, símbolos, nomes, pares padrão, contagem de 199 combinações |
| `catalog-consistency.test.ts` | as 25 relações de referência entre unidades (CORE-003) |
| `conversion-linear.test.ts` | fatores exatos, inversos, zero, sinal, mesma unidade, erros |
| `conversion-temperature.test.ts` | pontos canônicos, zero absoluto, 9 pares, ida e volta |
| `conversion-matrix.test.ts` | **as 199 combinações**, com finitude e ida e volta |
| `validation.test.ts` | negativos, zero absoluto, não finitos |
| `parse.test.ts` | separadores, transitórios, colagem, zeros à esquerda, colagem ambígua |
| `format.test.ts` | 8 algarismos, empates, limiares, extremos, mesma unidade |
| `convert-input.test.ts` | fluxo completo, estados, mudança de idioma, ausência de `NaN`/infinito |

O critério "sem `NaN` ou infinito apresentado" é verificado varrendo todas as unidades como origem e todos os pares da categoria, nas duas localidades, com 14 entradas — 5.572 conversões: todo resultado `ok` tem valor finito e texto sem `NaN` nem `Infinity`.

A regra de lint que impõe a pureza do motor foi **verificada por execução**: um `import { View } from 'react-native'` inserido em `src/core/locale.ts` produziu erro de `no-restricted-imports`; o arquivo foi restaurado em seguida.

### 15.7 Limitações e itens não verificados

- **Sem validação em dispositivo ou emulador.** Não há emulador, system-image, `adb` com dispositivo conectado nem `/dev/kvm` no container (§14.6). Nada aqui foi observado em runtime Android.
- **Cobertura dos glifos sobrescritos não verificada.** Não há arquivos de fonte no ambiente. Ver T-016.
- **`Intl` não é usado.** `TECHNICAL.md` §2 lista `Intl` como proposta não ratificada e os testes rodam em Node, onde `Intl` sempre existe — um teste jamais detectaria ausência de ICU no Hermes. Parsing e formatação usam separadores explícitos por localidade, sem dependência externa.
- **Nenhum build Android foi executado nesta fase.** O motor é TypeScript puro e não altera configuração nativa; o último build validado permanece o de §14.7.1.
- **`convertInput` existe para a Fase 2.** A interface principal não foi implementada e continua fora do escopo desta fase.

## 16. Interface principal — Fase 2

Esta seção registra o que foi **implementado e verificado**, não intenções. Data de referência: 2026-12-11.

### 16.1 Estrutura criada

```text
app/
  _layout.tsx                     provedor de tema MD3 e pilha de navegação
  index.tsx                       tela principal (composição)
src/
  theme/palettes.ts               temas claro e escuro
  components/
    layout.ts                     modo de layout e limiar do gesto de fechar
    categoryIcon.ts               ícone de cada categoria
    CategoryGrid.tsx              grade de categorias (§5.1)
    UnitButton.tsx                unidade selecionada + abertura do sheet
    ConversionPanel.tsx           origem, destino, inverter, limpar, copiar
    UnitSheet.tsx                 bottom sheet de unidades (§5.4)
  features/
    conversion/state.ts           estado temporário e reducer
    conversion/useConversion.ts   ligação com o React
    conversion/clipboard.ts       texto copiado (§5.6)
    localization/locale.ts        ponto único de idioma (provisório)
    localization/strings.ts       textos da interface, pt-BR e en
```

1.294 linhas somando `app/` e `src/` (fora `src/core`). Nenhum arquivo de `src/core` foi alterado nesta fase: a interface consome o motor por `convertInput`, `formatValueWithUnit`, `roundForDisplay`, `formatPlainNumber`, `getUnit`, `getCategory`, `getDefaultPair`, `normalizeInputText`, `getCategoryOfUnit` e `CATEGORIES`.

### 16.2 Estado e derivação do resultado

- O estado guarda **categoria, unidades e o texto digitado** — nada mais. O resultado é **derivado** por `convertInput` em `selectResult`, e não guardado: uma cópia do resultado poderia divergir do texto depois de trocar unidade ou categoria.
- `useReducer` com estado local (TECHNICAL.md §7), sem biblioteca externa.
- O idioma é **parâmetro do reducer**, não estado: `createConversionReducer(locale)`. Ao trocar de idioma, o reducer é recriado e o estado permanece — o comportamento que D-024 exige.
- `invert` (D-017) calcula o resultado do estado corrente, aplica `roundForDisplay` e reescreve a origem com `formatPlainNumber`, porque a notação científica é recusada na entrada (T-017). Verificado: `100 m → ft` apresenta `328,08399` e, após inverter, a origem passa a ser `328,08399`, e não o valor de precisão plena `328,0839895013123`.
- `toggle-sign` opera sobre o texto sem espaços nas pontas e insere hífen ASCII; a interface só oferece o controle em temperatura (§5.2). Nenhuma regra matemática é duplicada na interface.

### 16.3 Decisões de interface tomadas na implementação

- **Tema.** `useColorScheme` do React Native escolhe entre os dois temas, que é o comportamento inicial automático de §7.2 e D-020. Ponto único de troca para a Fase 3 (SET-002) em `app/_layout.tsx`.
- **Paleta.** As três cores aprovadas de §9 cobrem os dois temas por **troca de papéis**, sem derivar tons novos: no claro, primário `#2456A6` e container `#DCE8FF`; no escuro, primário `#DCE8FF` e container `#183D78`. Fundos e superfícies ficam com os padrões do Material 3. P-009 continua aberta.
- **Bottom sheet.** `Modal` transparente do núcleo do React Native, com `PanResponder` para o gesto de deslizar para baixo. Não foi adicionada biblioteca de bottom sheet nem se usou `react-native-gesture-handler`, que está presente apenas como dependência transitiva do Expo Router.
- **Botão de fechar no sheet.** §5.4 descreve fechar ao tocar fora e ao deslizar para baixo, e ambos exigem toque direto na tela. Como o conteúdo é modal (`accessibilityViewIsModal`), os leitores de tela ignoram o fundo, e o sheet ficaria sem saída alcançável pelo TalkBack. O botão de fechar é medida de acessibilidade (§9), não comportamento novo.
- **Ícones.** Tabela exaustiva sobre `CategoryId` em `src/components/categoryIcon.ts`: `ruler`, `weight-kilogram`, `thermometer`, `cup-water`, `speedometer`, `vector-square`. §9 registra que os ícones finais ainda podem ser refinados.
- **Adaptação de orientação.** `selectLayoutMode(width, height)` compara largura e altura — e não a orientação do aparelho —, de modo que tela dividida e janela redimensionada também são tratadas. Em paisagem a grade vira faixa rolável e os campos ficam lado a lado.
- **Idioma.** `pt-BR` fixo por `getActiveLocale` (T-020). A tabela de textos cobre `pt-BR` e `en`, mas a seleção pertence à Fase 3.

### 16.4 Dependências acrescentadas

Instaladas com `npx expo install`, que escolhe as versões compatíveis com o SDK 58:

| Pacote | Declarado | Instalado |
|---|---|---|
| `expo-clipboard` | `~58.0.4` | 58.0.4 |
| `@expo/vector-icons` | `^15.0.2` | 15.1.1 |
| `expo-font` | `~58.0.12` | 58.0.12 |
| `expo-asset` | `~58.0.21` | 58.0.21 |

**Defeito de resolução encontrado e corrigido.** `expo-asset` estava instalado **apenas** em `node_modules/expo/node_modules/`, enquanto `expo-font` estava na raiz — e `expo-font/build/FontLoader.js:1` importa `expo-asset`. A resolução falhava, o que quebraria em execução, não só no Jest. Declarar os dois pacotes explicitamente os elevou à raiz: `require.resolve('expo-asset', { paths: ['node_modules/expo-font'] })` passou a resolver. `expo install` também acrescentou `expo-font` e `expo-asset` ao array `plugins` do `app.json`; ambos os plugins são **inertes sem props** — `withFonts` e `withAssets` começam por `if (!props) return config` —, e as entradas foram mantidas por serem saída do mecanismo oficial, como já registrado em §14.9 para `expo-status-bar`.

`npx expo install --check` responde *Dependencies are up to date*.

### 16.5 Verificações executadas

Executadas em 2026-12-11, sobre o estado descrito acima:

| Comando | Resultado |
|---|---|
| `npm run typecheck` (`tsc --noEmit`) | sem erros |
| `npm run lint` (`expo lint`) | sem erros |
| `npm test` (`jest`) | **15 suítes, 177 testes, todos passando** (10,1 s) |
| `npx expo install --check` | *Dependencies are up to date* |

Suítes novas: `conversion-state.test.ts` (transições do reducer), `conversion-clipboard.test.ts` (texto copiado), `layout.test.ts` (modo de layout e limiar do gesto), `unit-sheet.test.tsx` (bottom sheet) e `main-screen.test.tsx` (fluxos da tela). `app-skeleton.test.tsx` foi removido: verificava a tela provisória da Fase 0, que deixou de existir.

**A biblioteca de testes mudou de API nesta versão.** React Native Testing Library 14 tem `render` e `fireEvent` assíncronos, e removeu as consultas `UNSAFE_*`. Os testes foram escritos para essa API: `await render(...)`, `await fireEvent...`, e a contagem de campos de entrada usa `container.queryAll(node => node.type === 'TextInput')`.

**Achado de acessibilidade que virou teste.** A biblioteca considera inacessível todo irmão de um elemento com `accessibilityViewIsModal` (`dist/helpers/accessibility.js`). Foi assim que se descobriu que o fundo do sheet não é alcançável por leitor de tela — origem do botão de fechar descrito em §16.3. A consulta ao fundo nos testes usa `includeHiddenElements`, com o motivo registrado no próprio teste.

### 16.6 Limitações e itens não verificados

- **Nenhum build Android foi executado nesta fase**, e o projeto gerado `android/` está **desatualizado** em relação às novas dependências nativas (`expo-clipboard`, `expo-font`, `expo-asset`): falta `expo prebuild`. O último build validado continua sendo o de §14.7.1, anterior a estas dependências. Registrado como P-017.
- **Sem validação em dispositivo ou emulador.** Não há emulador, system-image, `adb` com dispositivo conectado nem `/dev/kvm` no container (§14.6). Não foram observados: o teclado numérico efetivo do Android, o gesto de deslizar para baixo, o anúncio do Snackbar pelo TalkBack, o contraste real dos temas e a aparência dos ícones.
- **Revisão visual não executada.** Não houve prototipação nem captura de tela; a composição visual foi verificada apenas por testes de estrutura, não por inspeção. P-009 continua aberta.
- **Tema automático depende de P-016.** Sem `expo-system-ui`, o `prebuild` avisa que `userInterfaceStyle: "automatic"` pode não ter efeito no Android. Os dois temas existem e são escolhidos por `useColorScheme`, mas **qual deles o sistema reporta não foi verificado**.
- **A tabela `en` de textos não é usada em execução** nesta fase: a localidade ativa é `pt-BR` fixo (T-020).
- **O texto digitado é específico da localidade.** `1234,56` é válido em pt-BR e inválido em `en`, onde a vírgula é separador de milhar. Trocar de idioma exige reescrever o texto a partir do valor — costura já coberta por teste em `conversion-state.test.ts` e pertencente a SET-007 (Fase 3).
- **Confirmação de cópia.** Falha da área de transferência não tem comportamento definido em PRODUCT.md: o erro é capturado e nenhuma confirmação é exibida.

## 17. Configurações e localização — Fase 3

Esta seção registra o que foi **implementado e verificado**, não intenções. Data de referência: 2026-12-11.

### 17.1 Estrutura criada

```text
app/
  settings.tsx                    tela de configurações (Aparência, Idioma, Sobre)
src/
  features/preferences/
    types.ts                      ThemePreference, LanguagePreference, padrões
    resolve.ts                    resolveTheme, resolveLocale, localeFromSystemLanguages
    storage.ts                    leitura e gravação tolerantes a falha (AsyncStorage)
    system.ts                     idiomas do sistema (expo-localization)
    PreferencesContext.tsx        provedor e hook `usePreferences`
  features/conversion/
    ConversionContext.tsx         provedor do estado temporário da conversão
  features/about/
    app-info.ts                   versão lida de expo-constants
    licenses.ts                   lista de licenças (arquivo gerado)
  core/number-format/
    retranslate.ts                retranslateNumber: texto de uma localidade para outra
scripts/generate-licenses.mjs     gerador de `licenses.ts`
jest.setup.js                     mocks de AsyncStorage e expo-localization
```

3.265 linhas somando `src/` e `app/` (1.158 em `src/core`). O motor ganhou **uma** função nova — `retranslateNumber` —, justificada em §17.3; nenhuma função existente foi alterada.

### 17.2 Preservação da conversão em memória

Os dois provedores ficam **acima da pilha de navegação**, em `app/_layout.tsx`:

```text
PreferencesProvider  →  ConversionProvider  →  PaperProvider  →  Stack
```

- `PreferencesProvider` carrega tema e idioma e só então renderiza a interface (§7.3: "carregar antes da tela principal sempre que possível").
- `ConversionProvider` depende das preferências, porque o idioma define a gramática do campo de origem.

A alternativa — manter o estado na tela principal e contar com a pilha para não desmontá-la — foi descartada: dependeria de detalhes de montagem da navegação. Com os provedores acima da pilha, a preservação não depende de qual tela está em foco, e **nada é gravado** para obtê-la (Prompt 03, restrição explícita). Verificado por teste com o roteador real (`__tests__/app/navigation.test.tsx`).

### 17.3 Troca de idioma

O estado guarda `input` **e o idioma em que ele foi escrito** (`inputLocale`). O texto exibido é derivado:

```text
selectInput(state, locale) = state.input, se inputLocale === locale
                             retranslateNumber(state.input, inputLocale, locale), caso contrário
```

Essa forma foi escolhida por eliminar três problemas de uma vez: não há efeito nem render intermediário com o texto antigo lido na gramática nova; a troca de idioma é função pura do estado; e a digitação nunca é perdida, porque o texto gravado permanece intacto.

`retranslateNumber` (`src/core/number-format/retranslate.ts`) troca **apenas os separadores**, caractere a caractere. Consequências, todas verificadas por teste:

| Entrada | Comportamento |
|---|---|
| `1.234,56` (pt-BR) | `1,234.56` (en) — mesmo valor, mesmos dígitos |
| `007,50` (pt-BR) | `007.50` (en) — zeros à esquerda preservados, como §5.2 exige na digitação |
| `1,` (pt-BR) | `1.` (en) — continua **incompleto**, não vira erro |
| `abc`, `1.23` (pt-BR) | **inalterado** — inválido não tem interpretação a remapear |
| `0,0000001` (pt-BR) | `0.0000001` (en) — sem passar por notação científica |

A função pertence ao motor porque é ele que conhece a gramática dos separadores; escrevê-la na interface duplicaria esse conhecimento. Ela é pura, não arredonda e não descarta dígitos. **Consequência registrada:** um texto inválido na localidade de origem pode ser válido na de destino (por exemplo `1.23`, inválido em pt-BR, vale 1,23 em en), porque o mesmo texto tem significados diferentes em cada gramática — e D-031 proíbe inferir a localidade a partir do texto.

**Por que o idioma do sistema é assinado, e não lido uma vez.** O plugin de configuração do `expo-localization` acrescenta `locale` a `android:configChanges` (§17.5), o que impede o Android de recriar a Activity quando o idioma do aparelho muda. Sem assinar as mudanças por `useLocales`, a opção `system` só passaria a valer no próximo início do aplicativo. Verificado por teste que simula a troca de idioma do aparelho.

### 17.4 Persistência tolerante a falha

`storage.ts` grava **somente** tema e idioma, em duas chaves (`medida.preferences.theme` e `medida.preferences.language`). Nenhuma função lança:

- `loadPreferences` devolve os padrões automáticos em qualquer falha **e** quando um valor gravado é desconhecido, campo a campo — uma preferência gravada por uma versão futura não impede o aplicativo de abrir;
- `savePreferences` devolve `false` em falha. A escolha continua valendo na sessão, porque o estado em memória é atualizado de todo modo (§7.3: a falha não pode bloquear o uso).

Verificado com o armazenamento falhando nas duas direções (`__tests__/features/preferences-storage.test.ts` e `preferences-context.test.tsx`).

### 17.5 Dependências acrescentadas e efeito no projeto nativo

| Pacote | Declarado | Instalado | Decisão |
|---|---|---|---|
| `@react-native-async-storage/async-storage` | `2.2.0` | 2.2.0 | T-005, aprovada na Fase 0 |
| `expo-localization` | `~58.0.5` | 58.0.5 | T-022 |
| `expo-system-ui` | `~58.0.7` | 58.0.7 | T-023 |

`npx expo install --check` responde *Dependencies are up to date*.

**Efeito no `app.json` e no manifesto — lido no código, não observado.** `expo install` acrescentou `expo-localization` ao array `plugins` do `app.json`. Lendo `node_modules/expo-localization/plugin/build/withExpoLocalization.js`, esse plugin, **mesmo sem props**, faz:

1. `allowDynamicLocaleChangesAndroid` assume `true` por padrão, e isso acrescenta `|locale|layoutDirection` a `android:configChanges` da `MainActivity`;
2. `supportsRTL` assume `true`, e isso escreve `android:supportsRtl="true"` em `<application>`.

> **Correção da Fase 4.** O item 2 não produz mudança efetiva: o manifesto gerado em disco **já** traz `android:supportsRtl="true"`, herdado do template do Expo. O plugin reescreve o mesmo valor. O único efeito real é o item 1. Ver §18.3.

Nenhuma **permissão** é acrescentada. Os dois efeitos são próprios do pacote oficial e coerentes com o escopo aprovado — o primeiro é justamente o que faz a troca de idioma do aparelho não recriar a Activity. **Ressalva de evidência:** foram lidos no código do plugin; **não** foram conferidos em manifesto gerado, porque `expo prebuild` não foi executado nesta fase (P-017). Precisam ser auditados no próximo build, junto com as permissões já verificadas em §14.8.

### 17.6 Verificações executadas

| Comando | Resultado |
|---|---|
| `npm run typecheck` (`tsc --noEmit`) | sem erros |
| `npm run lint` (`expo lint`) | sem erros |
| `npm test` (`jest`) | **23 suítes, 246 testes, todos passando** (9,2 s) |
| `npx expo install --check` | *Dependencies are up to date* |
| `npm run licenses:generate` | 18 dependências diretas, todas com licença declarada |

Suítes novas: `retranslate.test.ts` (motor), `preferences-resolve.test.ts`, `preferences-storage.test.ts`, `preferences-context.test.tsx`, `preferences-system-locale.test.tsx`, `licenses.test.ts`, `settings-screen.test.tsx` e `navigation.test.tsx`. O `jest.setup.js` substitui o AsyncStorage pelo mock oficial do pacote e fixa `expo-localization` em `pt-BR`, para que a suíte não dependa do idioma da máquina (TECHNICAL.md §10).

**`navigation.test.tsx` usa o roteador real** (`renderRouter`, de `expo-router/testing-library`) sobre a árvore de `app/`, inclusive o layout raiz com os provedores reais. É onde os critérios de conclusão do Prompt 03 são exercidos de ponta a ponta: conversão preservada na ida e volta das configurações; categoria e unidades preservadas; troca de idioma preservando valor e unidades com o texto reescrito; entrada incompleta e inválida preservadas; tema escolhido chegando à interface renderizada; nenhuma chave de conversão gravada; reinício com as preferências gravadas e o campo de conversão vazio.

`src/features/localization/locale.ts` foi **removido**: era o `pt-BR` provisório de T-020, agora substituído pelas preferências.

### 17.7 Limitações e itens não verificados

- **Nenhum build Android foi executado**, e o projeto gerado `android/` antecede **seis** dependências nativas acumuladas desde o último build (§14.7.1). P-017, cujo alcance real está precisado em §18.3: os módulos são resolvidos por autolinking no build; o que depende de `prebuild` são os efeitos dos *config plugins*.
- **Sem validação em dispositivo ou emulador.** Não foram observados: o tema escuro e claro em tela real, o contraste das duas paletas, a troca de tema e de idioma em execução, o cabeçalho nativo da tela de configurações (título e botão voltar — que os testes **não** alcançam, porque são configurados como propriedades do cabeçalho nativo), o TalkBack lendo os controles de opção e o comportamento do teclado.
- **A política de privacidade é texto provisório** quanto à redação final: descreve o comportamento implementado, mas precisa ser revalidada em REL-006 contra o comportamento final e contra a declaração publicada na loja.
- **As licenças cobrem apenas as dependências diretas de produção** (T-026). As transitivas — cerca de 1.300 pacotes — não estão listadas.
- **A revisão visual da Fase 2 continua pendente** (UI-011 `IN_PROGRESS`), e a Fase 3 acrescenta telas a essa mesma pendência.

## 18. Auditoria integrada — Fase 4

Esta seção registra o que foi **executado e medido** na auditoria, os defeitos encontrados e o que o ambiente atual **não** permite verificar. Data de referência: 2026-12-11.

### 18.1 Verificações executadas

| Comando | Resultado |
|---|---|
| `npm run typecheck` (`tsc --noEmit`) | sem erros |
| `npm run lint` (`expo lint`) | sem erros |
| `npm test` (`jest`) | **24 suítes, 253 testes, todos passando** (12,3 s) |
| `npm run licenses:generate` | 18 dependências diretas, sem divergência em relação ao arquivo versionado |

Além dos comandos, foram feitas verificações por medição direta, descritas em §18.2.

### 18.2 Verificações sem defeito, com a evidência

- **Fatores do catálogo.** As 30 unidades lineares foram conferidas contra a **definição exata** de cada uma, escrita como fração de inteiros (`BigInt`) a partir das referências internacionais, comparando com a divisão IEEE-754 corretamente arredondada do racional. Todas as 30 são o `double` exato da definição — nenhuma diferença de 1 ulp. Os parâmetros afins de temperatura (Celsius `+273,15`, Fahrenheit `32 → 273,15` com inclinação `5/9`, Kelvin na origem) também conferem. Isso é mais forte que §15.3, que verifica **relações** entre unidades e não pegaria um conjunto inteiro deslocado; virou o teste `__tests__/core/catalog-definitions.test.ts`.
- **Casos extremos.** Entrada não representável em `double` (400 dígitos) e resultado que estoura (10³⁰⁶ km em milímetros) são **sinalizados**, e nunca aparece `NaN` nem infinito. Subnormal (`5e-324`) formata como `4,9406565 × 10⁻³²⁴`. Zero negativo normaliza para `0`. Os limiares de notação científica são exatos nos dois lados: `10⁻⁶` em forma decimal, `10¹²` em científica. O zero absoluto é exato nas três escalas: `−273,15 °C` e `−459,67 °F` convertem, `−273,16 °C` e `−459,68 °F` são recusados.
- **Parsing.** Agrupamento estrito (`1.234` válido em pt-BR e `1,234` em en; `12.34`, `1.2345` e `1,2,3` recusados), `+` recusado, notação científica recusada (T-017), espaços das pontas ignorados, `-0` normalizado.
- **Contraste.** 14 pares medidos nos dois temas, pela fórmula de luminância relativa da WCAG. Todos passam: o menor par de **texto** é 5,48:1 (rótulo de cartão não selecionado no tema escuro, mínimo 4,5:1) e o menor de **não-texto** é 4,44:1 (borda de campo no tema claro, mínimo 3:1). As cores dos temas próprios foram as medidas, além das herdadas do Material 3.
- **Permissões.** Nenhuma das seis dependências nativas acrescentadas nas Fases 2 e 3 declara `uses-permission` — verificado nos manifestos das próprias bibliotecas em `node_modules`, que são a origem das permissões mescladas. As permissões efetivas não devem mudar; a confirmação no manifesto mesclado depende do `prebuild`.
- **Rede.** Nenhuma chamada de rede no código do projeto (`fetch`, `XMLHttpRequest`, `WebSocket`, `axios`, URLs) e nenhum uso de `Linking`/`openURL`. `expo-updates` continua ausente; as meta-data `expo.modules.updates.*` do manifesto gerado são inertes. `INTERNET` segue bloqueada em `app.json`.
- **Persistência.** Só `src/features/preferences/storage.ts` toca armazenamento, com as duas chaves de preferência; o teste de integração confirma que nenhuma chave é gravada ao usar a conversão.
- **Acessibilidade por inspeção.** Todos os controles interativos têm rótulo e papel; categorias e opções expõem estado (`selected`/`checked`); o destino é texto somente leitura com rótulo que descreve o valor; o `Snackbar` do Paper usa `accessibilityLiveRegion="polite"`, então a confirmação de cópia é anunciada. Nenhum texto de interface é literal no código: tudo vem de `strings.ts`.
- **Código morto.** Nenhum símbolo público do motor deixou de ser usado; nenhum estilo declarado ficou sem referência; sem `console`, `TODO` ou `FIXME`.

### 18.3 Defeitos encontrados e corrigidos

1. **Botão de configurações abaixo do alvo de toque.** `app/index.tsx` não aplicava o alvo de 48 pt que os outros três `IconButton` usam; ficava nos 40 pt do contêiner padrão do Material 3. O estilo foi extraído para `src/components/layout.ts` (`iconButtonTouchTarget`) e passou a valer nos quatro botões de ícone. Guarda de regressão em `main-screen.test.tsx`.
2. **Título do bottom sheet sem `flexShrink`.** Em React Native um `Text` dentro de uma linha **não** encolhe sozinho (`flexShrink` padrão é 0). Com fonte ampliada, um título longo empurraria o botão de fechar para fora da tela, contra o critério "ausência de corte ou sobreposição de controles" de TESTING.md §7. Guarda de regressão em `unit-sheet.test.tsx`.
3. **Texto morto.** `selectedUnit` existia em `UiStrings`, em pt-BR e em inglês, sem nenhuma referência: o estado selecionado é exposto por `accessibilityState`, que é a forma correta. Removido.
4. **`README.md` desatualizado.** Declarava que "nenhuma funcionalidade de produto foi implementada", que o desenvolvimento estava pausado para migração de ambiente, que o build falhava por `MAX_PATH` (P-014, fechada em 2026-12-11) e trazia instruções de Windows. Reescrito para o estado real, incluindo as pendências.
5. **P-017 descrito de forma exagerada.** A documentação dava a entender que o aplicativo não roda sem `prebuild`. Verificado o mecanismo: os módulos nativos são resolvidos por **autolinking** durante o build do Gradle, que varre `node_modules`; o `prebuild` é necessário para os **efeitos dos config plugins**. Das seis dependências novas, quatro têm plugin (`expo-font` e `expo-asset`, inertes sem props; `expo-localization` e `expo-system-ui`, ativos). O que falta sem um novo `prebuild` é, portanto: o tema automático do `expo-system-ui` (`withAndroidUserInterfaceStyle`) e o `|locale|layoutDirection` do `expo-localization`. A descrição foi corrigida em §17.5, §17.7, `TASKS.md` e `DECISIONS.md`.
6. **Efeito do plugin do `expo-localization` sobre `supportsRtl`.** §17.5 afirmava que o plugin escreve `android:supportsRtl="true"`; o manifesto em disco já traz esse atributo, herdado do template, de modo que o efeito é nulo. Corrigido em §17.5.
7. **Contradição interna em `TASKS.md`.** A tabela de pendências do fechamento da Fase 2 ainda dizia P-016 "Aberta", contradizendo a Fase 3, que a fechou. Acrescentada nota de leitura, e `DECISIONS.md` passou a registrar que T-020 foi substituída.

Nenhum defeito de cálculo, parsing, formatação ou persistência foi encontrado: as verificações de §18.2 não apontaram divergência.

### 18.4 Observações sem correção

- **Entrada sintaticamente válida mas não representável** (por exemplo, 400 dígitos) produz a mensagem "Número inválido", e não "Valor fora dos limites". O requisito de PRODUCT.md §5.2 — nunca apresentar `NaN` ou infinito, com erro discreto — é atendido; distinguir os dois casos exigiria mudar o contrato de `ParseStatus`, o que não se justifica sem uma decisão de produto.
- **`experiments.typedRoutes: true` sem efeito prático hoje.** Os tipos de rota são gerados pelo servidor de desenvolvimento e não existem no repositório (`expo-env.d.ts` e `.expo/types/router.d.ts` ausentes), então as rotas não são verificadas por tipo. Não afeta o produto.
- **Altura visual dos botões de texto do Paper** (Material 3 usa 40 pt de altura com alvo de 48) não é mensurável sem dispositivo. O `Button` do Paper não declara altura mínima; a altura vem da tipografia mais o padding, e cresce com a fonte ampliada.
- **Ícones das categorias e ícone do aplicativo** seguem sujeitos a refinamento (P-009 e D-029).

### 18.5 O que o ambiente não permite verificar

Nada abaixo foi executado, por proibição explícita da fase e por falta de infraestrutura (§14.6). Não são resultados: são pendências.

1. `npx expo prebuild --platform android` — regenerar o projeto nativo e **auditar o manifesto mesclado**: permissões efetivas, `configChanges`, `supportsRtl`, `allowBackup` e o `localeConfig`.
2. Build `debug` e de `release`, e geração do AAB.
3. Execução em emulador ou aparelho: tema claro e escuro em tela real, contraste percebido, fontes ampliadas, densidades, telas pequenas e grandes, rotação, teclado numérico nativo, gesto de deslizar do bottom sheet, anúncio do TalkBack, confirmação de cópia e persistência das preferências após encerrar o processo.
4. Cobertura dos glifos sobrescritos da notação científica pela fonte do Android (T-016).
5. Operação sem rede em aparelho.

## 19. Ambiente GitHub Codespaces — integração nativa e primeiro build

Data de referência: **2026-12-11**. Esta seção registra o que foi **executado e medido** no GitHub Codespaces, ambiente **distinto** do Workspace Coder de §14. Onde os dois divergem, os números daqui **não substituem** os de §14 — são de outra máquina.

> **Persistência.** A toolchain Android está em `/tmp/medida-toolchain`, área **efêmera**. Em *rebuild* do Codespaces, apenas `/workspaces` é preservado (documentação oficial do GitHub: *"changes you have made outside the `/workspaces` directory are cleared"*). Stop/start preserva o filesystem do container.

### 19.1 Ferramentas instaladas e caminhos

| Ferramenta | Versão | Caminho |
|---|---|---|
| JDK (Temurin, LTS) | **17.0.21.1+2** | `/tmp/medida-toolchain/jdk-17.0.21.1+2` |
| Android cmdline-tools | build **17093898** (Pkg.Revision 24.0) | `$ANDROID_HOME/cmdline-tools/latest` |
| platform-tools | **37.0.3** | `$ANDROID_HOME/platform-tools` |
| platforms | **android-36**, **android-37.0** | `$ANDROID_HOME/platforms` |
| build-tools | **36.0.0**, **37.0.0** | `$ANDROID_HOME/build-tools` |
| NDK | **27.1.12297006** | `$ANDROID_HOME/ndk` |
| CMake (do SDK) | **3.22.1** (o selecionado pelo build) e **3.30.5** | `$ANDROID_HOME/cmake` |
| Ninja (do pacote CMake) | **1.10.2** nas duas versões | `$ANDROID_HOME/cmake/<versão>/bin/ninja` |
| Node.js / npm | 24.22.2 / 11.19.1 | imagem `devcontainers/universal` |

Integridade dos downloads conferida: JDK sha256 `0b0ac5ea…f7b4` contra a API do Adoptium; cmdline-tools sha1 `004febf4…9652` contra o `repository2-3.xml` do Google. Os JDK 21 e 25 do sdkman foram **mantidos**.

Node 24.22.2 **não** é o 26.15.0 do Coder (§14.1), mas está dentro do campo `engines` de `react-native@0.88.2` e `expo@58.1.2` — `^22.13.0 || ^24.3.0 || >= 26.0.0`.

### 19.2 Variáveis de ambiente da sessão

`/tmp/medida-toolchain/env.sh`, aplicado por `source`. **Não** foram alterados `.bashrc`, `.profile` ou dotfiles:

```
JAVA_HOME=/tmp/medida-toolchain/jdk-17.0.21.1+2
ANDROID_HOME=ANDROID_SDK_ROOT=/tmp/medida-toolchain/android-sdk
PATH += $JAVA_HOME/bin : $ANDROID_HOME/cmdline-tools/latest/bin : $ANDROID_HOME/platform-tools
```

O `java` do shell de login continua sendo o 25 do sdkman; o JDK 17 vale apenas nas sessões que fazem `source`.

### 19.3 CMake 3.22.1

`cmake;3.22.1` foi instalado **ao lado** de 3.30.5, que foi preservado. Foi o **3.22.1** que o build selecionou, confirmado em `android/app/.cxx/Debug/3z6p4m6y/arm64-v8a/CMakeCache.txt`:

```
CMAKE_COMMAND:INTERNAL=…/android-sdk/cmake/3.22.1/bin/cmake
CMAKE_MAKE_PROGRAM:UNINITIALIZED=…/android-sdk/cmake/3.22.1/bin/ninja
ANDROID_NDK:UNINITIALIZED=…/android-sdk/ndk/27.1.12297006
CMAKE_ANDROID_ARCH_ABI:UNINITIALIZED=arm64-v8a
```

A instalação era **necessária**, não redundante: é a versão que o AGP pede neste projeto (§14.1, §14.5).

### 19.4 Prebuild

`npx expo prebuild --platform android` — exit **0**, **9 s**, `package.json` **inalterado**. `android/` é ignorado pelo Git (`.gitignore:14`), conforme a Continuous Native Generation.

### 19.5 Configuração nativa efetiva

Saída de `./gradlew help` (exit 0; 5m14s com cache frio):

```
[ExpoRootProject] Using the following versions:
  - buildTools: 37.0.0   - minSdk: 24       - compileSdk: 37
  - targetSdk: 36        - ndk: 27.1.12297006
  - kotlin: 2.2.10       - ksp: 2.2.10-2.0.2
```

Idêntico a §14.5. Complementos medidos: Gradle wrapper **9.4.1**, AGP **9.2.1**, `newArchEnabled=true`, `hermesEnabled=true`; `reactNativeArchitectures` em `gradle.properties` continua com **quatro** ABIs — a restrição é apenas por `-P`, como §14.11.2 descreve.

Autolinking resolvido: **7 dependências React Native** (`@react-native-async-storage/async-storage`, `expo`, `react-native-gesture-handler`, `react-native-reanimated`, `react-native-safe-area-context`, `react-native-screens`, `react-native-worklets`) e **11 módulos Expo** — entre eles os seis das Fases 2 e 3: `expo-clipboard`, `expo-font`, `expo-asset`, `async-storage`, `expo-localization`, `expo-system-ui`.

**Ninja nesta máquina usa `-j 3`** (`ninja --help`: *default=3 on this system*, com `nproc=2`), contra **14** no Coder (§14.11.3). A paralelização nativa é **menor** aqui — o que reduz o pico de memória, não o tempo.

`react-native-paper@5.15.5` **não tem código nativo** (sem `android/`, sem `codegenConfig`): não participa da compilação e não é fonte de conflito de build com a New Architecture. A compatibilidade **em execução** com RN 0.88.2 + New Architecture permanece **não verificada** — depende de aparelho ou emulador.

### 19.6 Manifesto mesclado — efeitos dos config plugins e P-017

Lido dos manifestos mesclados gerados (`processDebugManifest` e `processReleaseManifest`) e do APK.

| Permissão | `debug` | `release` |
|---|:--:|:--:|
| `INTERNET`, `VIBRATE`, `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE` | ausentes | ausentes |
| `SYSTEM_ALERT_WINDOW` | **presente** | ausente |
| `ACCESS_LOCAL_NETWORK` | presente | ausente |
| `DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION` | presente | presente |
| `android:allowBackup` | `false` | `false` |

Idêntico a §14.8.3, incluindo a permanência de `SYSTEM_ALERT_WINDOW` apenas em `debug`.

**Efeitos dos config plugins — agora observados em manifesto gerado, não lidos no código:**

| Item | Valor efetivo |
|---|---|
| `android:configChanges` | `keyboard\|keyboardHidden\|orientation\|screenSize\|screenLayout\|uiMode\|smallestScreenSize\|assetsPaths\|locale\|layoutDirection` |
| `android:supportsRtl` | `true` |
| `android:screenOrientation` | `unspecified` |
| `expo_system_ui_user_interface_style` (`strings.xml`) | `automatic` |
| `localeConfig` | **ausente** |

O item `|locale|layoutDirection` é o efeito real do plugin do `expo-localization` previsto em §17.5 — **confirmado** no manifesto mesclado e no APK (`configChanges=0x80002fb4`). `supportsRtl=true` já vinha do template, como §17.5 corrigiu. O `expo-system-ui` escreve o estilo `automatic`. Não há `localeConfig` porque `supportedLocales` não está configurado em `app.json`.

Entram também no manifesto mesclado, pelas dependências das Fases 2 e 3: `expo.modules.clipboard.ClipboardFileProvider` e `expo.modules.filesystem.FileSystemFileProvider` — nenhuma permissão nova.

**P-017 — resolvida no escopo Debug/arm64-v8a.** `prebuild`, build e auditoria do manifesto mesclado foram executados. Build de release, AAB e validação em aparelho **não** foram feitos.

### 19.7 Build Debug — arm64-v8a

Comando de §14.11.1, executado com `setsid`+`nohup`, log e PID fora do repositório:

```bash
./gradlew :app:assembleDebug -PreactNativeArchitectures=arm64-v8a --max-workers=2 --console=plain
```

**Três tentativas.** As duas primeiras falharam com o mesmo sintoma; a terceira concluiu.

| # | Duração | Resultado | Última tarefa registrada | Memória disponível mínima |
|---|---:|---|---|---:|
| 1 | 169 s | `FAILURE: Gradle build daemon disappeared unexpectedly` | `async-storage:compileDebugJavaWithJavac` | 980 MB |
| 2 | 335 s | idem | `:app:mergeExtDexDebug` | 1.007 MB |
| 3 | **860 s** | **`BUILD SUCCESSFUL`**, exit code 0 | — | **1.848 MB** |

Diferença relevante entre as tentativas: antes da 1ª havia **daemons residentes** — Gradle de 1,83 GB e **dois** daemons Kotlin somando 1,66 GB — deixados por `./gradlew help`; antes da 3ª, nenhum. O item 3 do procedimento de §14.11.5 (`./gradlew --stop`) foi aplicado da 2ª tentativa em diante.

**Limitação de evidência sobre as falhas.** Não foi possível determinar **o que** terminou o daemon. Medido: **nenhum** registro de OOM no kernel (`dmesg`), `oom_kill` do cgroup = **0**, **nenhum** `hs_err_pid*.log`, **nenhum** `OutOfMemoryError`. O log do daemon termina em *"Daemon vm is shutting down… terminated in response to a user interrupt"* — saída por *shutdown hook* (sinal), não por crash. A pressão foi real (PSI de memória `some avg60` até 4,8%, PSI de CPU até 91%), mas **não há prova direta de OOM**. O `dmesg` visível dentro do container não registra nada após o boot, o que também pode significar visão incompleta do buffer do kernel. A causa fica registrada como **não estabelecida**, e não deve ser preenchida por inferência.

Terceira execução: **328 tarefas — 135 executadas, 193 já atualizadas**, **zero erros**. As seis configurações nativas (`app`, `expo-modules-core`, `react-native-gesture-handler`, `react-native-reanimated`, `react-native-screens`, `react-native-worklets`) foram compiladas para `arm64-v8a`. Avisos, nenhum erro: `android.builtInKotlin`/`android.newDsl` obsoletos no AGP 9, APIs `*Variants` obsoletas, avisos de depreciação em C/C++ do React Native e do `expo-modules-core`, e recursos obsoletos do Gradle 9 (relatório em `android/build/reports/problems/problems-report.html`).

O AGP invoca o ninja diretamente, como §14.11.3 apurou — confirmado em `android/app/build/intermediates/cxx/Debug/3z6p4m6y/logs/arm64-v8a/build_command_targets`:

```
/tmp/medida-toolchain/android-sdk/cmake/3.22.1/bin/ninja -C …/app/.cxx/Debug/3z6p4m6y/arm64-v8a appmodules …
```

### 19.8 Métricas de recursos (3ª execução)

Amostragem a cada 5 s, 457 amostras.

| Indicador | Valor |
|---|---|
| Memória disponível mínima | **1.848 MB** de 7.942 MB (~6,1 GB em uso no pico) |
| Maior JVM (RSS) | **1.613 MB** |
| Swap em uso | **0 MB** — o ambiente não tem swap |
| PSI memória, pico `some avg60` | **16,2%** |
| PSI CPU, pico `some avg60` | **97,7%** |
| Faltas de página maiores | 54.825 |
| Disco `/workspaces` | 15.008 MB → **8.261 MB livres** (−6,7 GB) |
| Duração | 14m19s |

**Limitação:** o pico de RSS **dos processos nativos** não foi medido de forma confiável — o amostrador procurou o processo `clang`, e o compilador é invocado como `clang++`. Os números de sistema acima são os válidos; nenhum valor de RSS nativo é reportado.

### 19.9 Artefato

| Item | Valor |
|---|---|
| APK | `android/app/build/outputs/apk/debug/app-debug.apk` |
| Tamanho | **78.493.227 bytes** (~74,9 MiB) |
| SHA-256 | `856783a5f1c64b99dce4471632d225eac3a9ff58f7c53b29217c56b9a3d1bc6c` |
| Integridade | `unzip -t` → *No errors detected* |
| ABIs | **somente `arm64-v8a`** |
| Bibliotecas nativas | 24 |
| `classes*.dex` | 20 |
| `applicationId` | `io.github.lucasmm96.medida` |
| `versionCode` / `versionName` | 1 / `1.0.0` |
| `compileSdkVersion` / `targetSdkVersion` / `minSdkVersion` | **37 / 36 / 24** |
| `allowBackup` / `supportsRtl` | `false` / `true` |
| Permissões | `SYSTEM_ALERT_WINDOW`, `ACCESS_LOCAL_NETWORK`, `DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION` |

`compileSdk`, `targetSdk`, `minSdk`, `applicationId`, versão, `allowBackup`, `supportsRtl` e permissões foram lidos do **próprio APK** com `aapt2`, não do código-fonte.

**O APK não foi instalado nem executado**: não há aparelho conectado nem emulador validado neste ambiente.

### 19.10 Diferenças em relação ao Coder (§14)

| Item | Coder (§14) | Codespaces (§19) |
|---|---|---|
| vCPU | 12 | **2** |
| Memória | 7,6 GiB + swap | 7.942 MB, **sem swap** |
| Disco livre | ~924 GB | ~8–15 GB (`/workspaces` divide o dispositivo com o Docker) |
| Ninja (jobs por invocação) | 14 | **3** |
| JDK | 17.0.21.1+2 | idem |
| Node | 26.15.0 | 24.22.2 |
| Local da toolchain | `$HOME` (persiste a stop/start) | `/tmp` (**efêmera**) |
| Build Debug de 4 ABIs | 9m32s, pico de 8.271 MB, com swap | **não executado** |
| Build Debug de 1 ABI | 35 s (totalmente incremental) | **14m19s (frio)**, sem swap |

### 19.11 Limitações e pendências

1. **Toolchain em área efêmera** — some em *rebuild* do Codespaces. Local definitivo e persistência ainda não decididos.
2. **Causa da morte do daemon nas tentativas 1 e 2 não estabelecida** (§19.7). Não preencher por inferência.
3. **Sem swap e com 2 vCPU**, um build de quatro ABIs é inviável neste ambiente; **não foi tentado**, conforme o limite da etapa.
4. **Pico de RSS dos processos nativos não medido** (§19.8).
5. **Validação em dispositivo ou emulador continua não executada** — não há aparelho, emulador nem `/dev/kvm`. `QA-007` segue bloqueada.
6. **A lacuna de §14.11.7 não foi fechada.** Mediu-se um build **frio de uma ABI**, mas em **outra máquina** (2 vCPU, ninja `-j 3`) e **sem comparação com quatro ABIs**. Não serve como prova do ganho de memória ou de tempo da restrição de ABI no Coder.
7. **Build de release, AAB e assinatura de produção não foram executados** — pertencem à Fase 5 e estão fora do limite desta etapa.

## 20. Codespaces — sustentabilidade do ambiente

Data de referência: **2026-12-11**. Auditoria de armazenamento, medições de build incremental e avaliação de capacidade. Nada foi movido, apagado ou reconfigurado: esta seção é **diagnóstico e recomendação**.

### 20.1 Topologia de armazenamento (medido)

Três dispositivos, não um:

| Dispositivo | Tamanho | Montagens | Uso medido |
|---|---|---|---|
| `/dev/loop4` | 32 GB | `/` (overlay), `/workspaces`, `/var/lib/docker`, `/var/lib/containerd`, `/workspaces/.codespaces/.persistedshare` | 23,3 GB usados, **7,1 GB livres (77%)** |
| `/dev/sdc1` | 45 GB | `/tmp` | 8,5 GB usados, 34 GB livres |
| `/dev/sda1` | 30 GB | `/vscode`, `/.codespaces/bin`, `/workspaces/.codespaces/shared` | 16 GB usados |

Máquina, lida da API do GitHub (`/user/codespaces/<nome>`): **`basicLinux32gb`**, `cpus: 2`, `memory_in_bytes: 8589934592` (8 GiB), `storage_in_bytes: 34359738368` (32 GiB).

> **Correção de §19.8.** `/` e `/workspaces` **não são volumes independentes**: `df` devolve números idênticos porque ambos vivem no **mesmo `loop4`**, junto com os dados do Docker. A queda de 6,7 GB registrada em §19.8 como "disco `/workspaces`" é do **dispositivo compartilhado**, não do diretório do projeto. O espaço disponível de um é o do outro.

### 20.2 Mapa de consumo

| Caminho | Tamanho | Dispositivo | Persiste a stop/start | Sobrevive a rebuild | Regenerável | Impacto de remover |
|---|---:|---|---|:--:|---|---|
| `/tmp/medida-toolchain` | **3,7 GB** | sdc1 | inferido sim | **não** | sim, ~2–3 min | perde a toolchain |
| `…/node_modules` | **4,1 GB** | loop4 | sim | **sim** | sim, mas exige `npm ci` + recompilação nativa | recompilação nativa completa |
| `…/node_modules/*/android/build` + `.cxx` | **3,44 GB** (parte do acima) | loop4 | sim | **sim** | só recompilando | idem |
| `…/android` | **1,3 GB** | loop4 | sim | **sim** | sim, exige `prebuild` + build | build completo |
| `~/.gradle` | **4,5 GB** | loop4 (overlay) | sim | **não** | sim, por re-download e retransformação | re-baixar ~1,1 GB e refazer 3,1 GB de transforms |
| `~/.cache` / `~/.local` | 606 MB / 536 MB | loop4 | sim | não | parcialmente | — |
| `~/.android` | 281 MB | loop4 | sim | não | sim (o CLI se reinstala) | — |
| `~/.npm` | 235 MB | loop4 | sim | não | sim | — |
| `/vscode` | 6,5 GB | sda1 | — | — | — | não pertence ao projeto |

**`node_modules` não é só dependência.** Dos 4,1 GB, **3,44 GB são saída de compilação nativa** gravada dentro dos próprios pacotes:

| Módulo | Total | `android/build` | `android/.cxx` |
|---|---:|---:|---:|
| `react-native-reanimated` | 1.303 MB | 831 MB | 459 MB |
| `react-native-worklets` | 870 MB | 753 MB | 98 MB |
| `expo-modules-core` | 712 MB | 513 MB | 159 MB |
| `react-native-gesture-handler` | 359 MB | 348 MB | 4 MB |
| `react-native-screens` | 281 MB | 261 MB | 10 MB |
| `react-native-safe-area-context`, `async-storage`, demais | ~15 MB | ~5 MB | 0 |

Consequência prática: **`npm ci` destrói 3,4 GB de artefatos nativos caros** (§14.11.4) — e, como `node_modules` está em `/workspaces`, esses artefatos **sobrevivem a rebuild**, o que não era evidente.

### 20.3 Origem do consumo do build frio

| Componente | Delta medido | Onde foi gravado |
|---|---:|---|
| `~/.gradle` (transforms 3,1 GB + `modules-2` 1,1 GB) | **+3,1 GB** (de 1,4 GB para 4,5 GB) | overlay → loop4 |
| saídas nativas em `node_modules/*/android/` | **+3,4 GB** | `/workspaces` → loop4 |
| `android/app/build` + `android/app/.cxx` | **+1,3 GB** | `/workspaces` → loop4 |
| **soma medida** | **~7,8 GB** | |
| queda observada em `df` no dispositivo | **6,7 GB** | |

A soma das medições por diretório **excede em ~1,1 GB** a queda observada no dispositivo. A diferença **não foi reconciliada** e fica registrada como tal; as medições por diretório (`du`) são as reportadas, e a queda de `df` é a de referência.

O maior consumidor isolado é o **cache de transforms do Gradle (3,1 GB)**, seguido pelas saídas nativas dentro de `node_modules`. **Não** é o diretório do projeto em si: o código versionado do repositório tem 1,7 MB de `.git` e menos de 1 MB de fontes.

### 20.4 O que sobrevive a quê

| Evento | `/workspaces` | `/tmp` | `~` (overlay) |
|---|:--:|:--:|:--:|
| Stop/start | sim (documentado) | inferido sim | inferido sim |
| **Rebuild** | **sim (documentado)** | **não** | **não** |

Fonte da coluna de rebuild: documentação oficial do GitHub — *"changes you have made outside the `/workspaces` directory are cleared"*. A linha de stop/start é **inferência** a partir do fato de o container ser preservado; não foi testada (não se para o Codespace para medir).

Consequência: um rebuild **não** perde `node_modules` (4,1 GB, com 3,4 GB de nativos), `android/` (1,3 GB) nem o histórico de tarefas do Gradle (`android/.gradle`, 7,9 MB). Perde a **toolchain** (3,7 GB em `/tmp`) e o **cache do Gradle** (4,5 GB em `~`).

### 20.5 Medições de build — frio × incremental

Comando idêntico em todas: `./gradlew :app:assembleDebug -PreactNativeArchitectures=arm64-v8a --max-workers=2 --console=plain`.

| Execução | Natureza | Duração | Tarefas | Memória disp. mínima | PSI CPU máx. | Disco consumido | Resultado |
|---|---|---:|---|---:|---:|---:|---|
| Tentativa 1 | frio | 169 s | — | 980 MB | — | +2,0 GB | daemon terminado |
| Tentativa 2 | frio | 335 s | — | 1.007 MB | 91,6% | +0,2 GB | daemon terminado |
| Tentativa 3 | **frio** | **860 s** | 328 (135 exec.) | 1.848 MB | 97,7% | **−4,5 GB** | **SUCCESSFUL** |
| **Incremental 1** | sem alteração | **103 s** | 328 (21 exec., 307 up-to-date) | **3.727 MB** | 73,0% | **~0** | SUCCESSFUL |
| **Incremental 2** | sem alteração | **51 s** | 328 (21 exec., 307 up-to-date) | **3.519 MB** | — | **~0** | SUCCESSFUL |

Leituras:

- **Build frio: 14m19s. Build incremental sem alteração: 51–103 s.** Fator de ~10×.
- **O incremental não consome disco** (7.122 → 7.123 MB livres) e **não regera o APK**: tamanho, SHA-256 e carimbo de tempo permaneceram idênticos nas duas medições (`856783a5…bc6c`, 78.493.227 bytes, 21:52).
- **21 tarefas executam mesmo sem alteração** — são tarefas não cacheáveis (verificação de versão do React Native e do Worklets, `preBuild`, `generateInlineModules`). É o piso de qualquer invocação.
- **As duas medições incrementais concordam** (mesma contagem de tarefas, mesma duração na ordem de 1 minuto), o que indica estabilidade.
- O **incremental nunca chegou perto da pressão do frio**: memória disponível mínima de 3,5–3,7 GB contra 980–1.848 MB.

> **Não extrapolar.** 51–103 s vale para *nenhuma alteração de código*. Uma alteração em `src/` ou `app/` recompila Kotlin/Java e reempacota, sem tocar no nativo; uma alteração em `package.json`, `app.json` ou um `prebuild` volta ao caminho frio. Nenhuma dessas duas situações foi medida nesta etapa.

### 20.6 Capacidade da máquina

Fatos medidos, para 2 vCPU e 8 GiB: build frio de 860 s; PSI de CPU até **97,7%** (tarefas paradas esperando CPU); memória disponível mínima de **1.848 MB** sem swap; `ninja -j 3`; 7,1 GB livres no dispositivo compartilhado; e **duas de três** tentativas frias terminadas com o daemon do Gradle desaparecendo, por causa **não estabelecida** (§19.7).

Preços oficiais por núcleo (documentação do GitHub): 2 núcleos US$ 0,18/h, 4 núcleos US$ 0,36/h, 8 núcleos US$ 0,72/h — o custo escala com os núcleos.

**Avaliação.** O frio é limitado por **CPU** (PSI ~98%), não por memória: subir núcleos ataca o gargalo dominante. Mas **mais núcleos tendem a aumentar o paralelismo do ninja** — aqui ele usa `-j 3`, valor que o próprio ninja informa como padrão *nesta* máquina de 2 núcleos —, o que **aumenta** o pico de memória; a mitigação exige que a memória cresça junto. Ainda assim, **não é possível afirmar que o desaparecimento do daemon seria resolvido**: a causa não foi estabelecida, e atribuí-la a OOM não tem evidência.

**Recomendação de custo-benefício:** manter a máquina de 2 núcleos no **uso cotidiano** — o incremental de ~1 min não justifica dobrar o custo/hora — e considerar uma máquina maior apenas para as ocasiões **raras** de build frio (`prebuild`, `npm ci`, rebuild), já que o tipo de máquina pode ser trocado em um Codespace publicado. **Nada foi alterado nesta etapa.**

### 20.7 Reprodutibilidade — recomendação, não implementada

O ambiente atual é reproduzível apenas por uma sequência de comandos registrada em §19.1 e §19.2. Depois de um rebuild, a recuperação exige reinstalar a toolchain (~2–3 min, medidos) e re-baixar o cache do Gradle (~1,1 GB).

Alternativas avaliadas:

| Alternativa | Persistência | Espaço em loop4 | Recuperação | Manutenção | Risco |
|---|---|---|---|---|---|
| **A. `/tmp` + script versionado** (atual + script) | não | **0** | ~3 min, um comando | baixa | esquecer de rodar |
| B. Toolchain em `/workspaces` | sim | **+3,7 GB** → ~3,4 GB livres | 0 | baixa | aperta o volume que já está a 77% |
| C. `.devcontainer` + `onCreateCommand` | sim | +~4 GB (**estimativa**, não medido) | 0, automática | média | mudança estrutural; exige rebuild; mesmo consumo |
| D. `~/toolchains` | não | +3,7 GB | ~3 min | baixa | perde em rebuild **e** consome o volume apertado |

**Recomendação:** **A**, com um script de bootstrap versionado que fixa as versões de §19.1. Justificativa medida: reinstalar a toolchain custa ~2–3 min e **zero espaço permanente**, enquanto qualquer forma de persistência custa ~3,7 GB em um dispositivo com 7,1 GB livres que **também** hospeda o Docker e o cache do Gradle. Rebuilds são raros; o custo de recuperação é baixo.

Se o usuário preferir persistência, a opção **B** é a mais simples, mas **só é segura em conjunto** com a redução do consumo em loop4 — a candidata natural é `GRADLE_USER_HOME` (§20.8), o que devolve ~4,5 GB.

**Nada foi criado nesta etapa**: nem `.devcontainer`, nem script. É mudança estrutural e depende de decisão (§20.9).

### 20.8 Caches e artefatos — recomendação

| Item | Onde está | Recomendação | Motivo |
|---|---|---|---|
| Saídas nativas em `node_modules` (3,44 GB) | `/workspaces` | **manter** | já persiste a rebuild; regenerar custa o build frio |
| `android/app/build` + `.cxx` (1,3 GB) | `/workspaces` | **manter** | idem; é o que faz o incremental ser de ~1 min |
| `~/.gradle` (4,5 GB) | loop4 | **manter por padrão**; mover para `/tmp` só se o volume apertar | mantém o incremental rápido; mover troca 4,5 GB de espaço por re-download após rebuild |
| Cache de build do Gradle (`org.gradle.caching`) | **não habilitado** | **não habilitar agora** | mudaria `gradle.properties`, arquivo **gerado** por `prebuild` (§14.11.2); decisão separada |
| `~/.npm` (235 MB) | loop4 | manter | custo pequeno; regenerar exige rede |
| `/tmp/medida-toolchain/downloads` (514 MB) | sdc1 | **pode ser removido** | são os arquivos já extraídos; recuperáveis por download |
| `/vscode` (6,5 GB) | sda1 | não é do projeto | fora de escopo |

**Nenhum cache foi apagado nesta etapa.** As remoções candidatas acima não foram executadas: dependem de aprovação, e o ganho em loop4 é pequeno (514 MB em `/tmp`, que não é o volume apertado).

### 20.9 Procedimento operacional recomendado

**Início de sessão**

```bash
source /tmp/medida-toolchain/env.sh      # se o diretório existir
java -version                            # deve responder 17.0.21.1
sdkmanager --list_installed | head       # toolchain presente
df -h /workspaces                        # espaço no dispositivo compartilhado
```

**Se a toolchain não existir** (após rebuild): reinstalar conforme §19.1 — JDK por `api.adoptium.net`, cmdline-tools e componentes por `sdkmanager`, com as versões fixadas —, conferindo os checksums. **~2–3 min.**

**Antes de qualquer build nativo**

```bash
cd /workspaces/medida/android
./gradlew --stop                         # §14.11.5, item 3 — só se não houver build ativo
free -m; df -h /workspaces               # registrar antes
```

**Build cotidiano** — sempre uma ABI:

```bash
./gradlew :app:assembleDebug -PreactNativeArchitectures=arm64-v8a --max-workers=2 --console=plain
```

Esperado sem alterações: **~1 min**. Com alteração em `src/`/`app/`: não medido. Depois de `prebuild` ou `npm ci`: **caminho frio, ~14 min** — planejar, e considerar máquina maior (§20.6).

**Monitoramento** — durante builds longos, acompanhar `free -m`, `cat /proc/pressure/memory` e `df -h /workspaces`. Sinal de alarme: memória disponível abaixo de ~1 GB **e** PSI de memória subindo; interromper de forma controlada e preservar os logs (§14.11.5).

**Quando reinstalar componentes**: se `java -version` não responder 17, se `sdkmanager --list_installed` não listar os oito pacotes, ou se `df -h /workspaces` cair abaixo de ~2 GB livres.

**O que não fazer por rotina:** `npm ci`, `npx expo prebuild`, `gradlew clean`, remoção de `~/.gradle` ou de `.cxx` — todos destroem artefatos caros (§14.11.4, §20.2).

### 20.10 Pendências desta etapa

| # | Assunto | Situação |
|---|---|---|
| 1 | Onde manter a toolchain de forma persistente | **Aguarda decisão** — recomendação em §20.7 (opção A) |
| 2 | Criar `.devcontainer/devcontainer.json` e script de bootstrap | **Aguarda decisão** — mudança estrutural; desenho em §20.7 |
| 3 | Mover `GRADLE_USER_HOME` para `/tmp` | **Aguarda decisão** — troca espaço por tempo de recuperação |
| 4 | Causa do desaparecimento do daemon nas tentativas frias | **Não estabelecida** — não preencher por inferência |
| 5 | Tempo de build após alteração em `src/`/`app/` | **Não medido** |
| 6 | Diferença de ~1,1 GB entre a soma das medições e a queda de `df` | **Não reconciliada** |
| 7 | Validação em dispositivo/emulador | **Pendente** — `QA-007` |

## 21. Automação do ambiente — scripts versionados

Data de referência: **2026-12-11**. Dois scripts em `scripts/`, ambos idempotentes e sem segredos. A política que os rege está em `CLAUDE.md` §8.

### 21.1 `scripts/setup-android-toolchain.sh`

Reconstrói a toolchain em `/tmp/medida-toolchain` (ou em `$MEDIDA_TOOLCHAIN_ROOT`), nas versões de §19.1, e gera o `env.sh`.

```bash
bash scripts/setup-android-toolchain.sh --confirm-sdk-license
source /tmp/medida-toolchain/env.sh
```

**Garantias implementadas:**

| Requisito | Como |
|---|---|
| Versões fixadas | Constantes no topo do script, com a referência a §19.1 |
| Checksums oficiais | JDK sha256 `0b0ac5ea…f7b4` (API do Adoptium); cmdline-tools sha1 `004febf4…9652` (`repository2-3.xml`) |
| Não baixar de novo o que está íntegro | Arquivo local com checksum **e** tamanho corretos é reutilizado |
| Idempotência | Cada etapa verifica antes de agir; reexecução completa não baixa nem reinstala nada |
| Parar em divergência | Checksum ou tamanho divergente aborta com código 1; JDK presente com versão inesperada **não** é sobrescrito |
| Licenças | Instalar pacotes exige `--confirm-sdk-license` (ou confirmação interativa); sem isso, sai com código 3 |
| Sem componentes extras | Lista fechada de oito pacotes; nada além é instalado |
| Sem prebuild nem build | O script não invoca `expo` nem `gradle` |

**Códigos de saída:** `0` sucesso · `1` falha de validação, checksum ou versão · `2` argumento inválido · `3` licença não confirmada.

**Observação sobre licenças.** Este CLI do Android não tem etapa interativa de licença: ele registra o aceite em `licenses/android-sdk-license` ao instalar. O script não passa nenhum flag de aceite — exige que o humano autorize a instalação, e informa explicitamente que o aceite será registrado.

**Escopo do `env.sh`:** `JAVA_HOME`, `ANDROID_HOME`, `ANDROID_SDK_ROOT` e `PATH`. **Não** altera `.bashrc`, `.profile` ou dotfiles — o carregamento é explícito, por `source`.

### 21.2 `scripts/verify-android-env.sh`

Verificação de prontidão, **somente leitura**: não instala, não apaga, não move, não modifica e não encerra processos. Não invoca `sdkmanager` nem `adb` (evita efeitos colaterais de estado); lê as versões dos `source.properties` do SDK.

```bash
bash scripts/verify-android-env.sh
```

Cobre: JDK efetivo, `env.sh` e variáveis da sessão, SDK, command-line tools, platform-tools, platforms 36 e 37.0, build-tools 36.0.0 e 37.0.0, NDK, CMake 3.22.1 e 3.30.5 com ninja, Gradle Wrapper do projeto, `node_modules`, `android/`, saídas nativas dos cinco módulos, `android/app/build`, `android/app/.cxx`, `GRADLE_USER_HOME`, espaço em `/workspaces` `/tmp` `/`, memória, swap, CPUs e processos Java/ninja/clang/cmake ativos.

Saída classificada em `[OK]`, `[AVISO]`, `[ERRO]` e uma lista de **AÇÕES RECOMENDADAS**. **Código de saída:** `0` sem ERRO · `1` com ao menos um ERRO.

### 21.3 Procedimento de inicialização de sessão

```bash
# 1. Só se a toolchain estiver ausente ou incompleta (após rebuild):
bash scripts/setup-android-toolchain.sh --confirm-sdk-license

# 2. Carregar o ambiente
source /tmp/medida-toolchain/env.sh

# 3. Conferir
bash scripts/verify-android-env.sh
```

O bootstrap **não** é executado automaticamente e **não** deve ser colocado em comandos de abertura de terminal: quando a toolchain já existe, ele é desnecessário.

### 21.4 Medições de referência

| Natureza | Duração | Tarefas | Memória disp. mínima |
|---|---:|---|---:|
| Frio (uma ABI, tudo do zero) | **860 s** | 328 (135 executadas) | 1.848 MB |
| Incremental, sem alteração | **51–103 s** | 328 (21 executadas, 307 up-to-date) | 3.519–3.727 MB |

O incremental não consome disco e não regera o APK. **Não medido:** build após alteração em `src/`/`app/`; recuperação após rebuild.

### 21.5 Pendências

| # | Assunto | Situação |
|---|---|---|
| 1 | Validar o bootstrap com `--confirm-sdk-license` de ponta a ponta | **Não executado** — provocaria reinstalação completa; a etapa o proíbe |
| 2 | Tempo de build após alteração em `src/`/`app/` | **Não medido** |
| 3 | Recuperação real após rebuild do Codespaces | **Não medida** — exigiria reconstruir o ambiente |
| 4 | Causa do desaparecimento do daemon nos builds frios | **Não estabelecida** |

