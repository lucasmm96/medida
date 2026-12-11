# Registro de decisões — Medida

Este arquivo registra decisões aprovadas pelo responsável pelo produto. Sugestões técnicas e itens pendentes ficam identificados separadamente.

## Decisões de produto aprovadas

| ID | Tema | Decisão |
|---|---|---|
| D-001 | Nome | Nome exibido: Medida |
| D-002 | Plataforma | Android inicialmente |
| D-003 | Distribuição | Google Play como canal pretendido |
| D-004 | Modelo | Gratuito, sem anúncios e sem compras internas |
| D-005 | Operação | Funcionalidade integral offline; sem comunicação de rede em runtime |
| D-006 | Dados | Sem backend, banco, login, sincronização, histórico ou favoritos |
| D-007 | Categorias | Comprimento, massa, temperatura, volume, velocidade e área |
| D-008 | Unidades | Catálogo conforme `.ai/specs/PRODUCT.md` |
| D-009 | Pares padrão | Pares definidos em `PRODUCT.md` |
| D-010 | Entrada | Teclado numérico nativo Android |
| D-011 | Conversão | Instantânea; origem editável e destino somente leitura |
| D-012 | Categoria | Preservar valor digitado e carregar par padrão da nova categoria |
| D-013 | Unidade | Seleção por bottom sheet |
| D-014 | Precisão | Até 8 algarismos significativos; arredondar somente apresentação |
| D-015 | Notação | Científica para não nulos menores que 10⁻⁶ ou maiores/iguais a 10¹² |
| D-016 | Negativos | Permitidos somente em temperatura |
| D-017 | Inversão | Usar o valor apresentado/arredondado como nova origem |
| D-018 | Copiar | Copiar número junto com símbolo da unidade |
| D-019 | Idioma | `system`, `pt-BR`, `en`; idioma inicial automático |
| D-020 | Tema | `system`, `light`, `dark`; tema inicial automático |
| D-021 | Persistência | Persistir somente tema e idioma |
| D-022 | Reinício | Iniciar sempre em Comprimento, Metro → Pé, sem valor |
| D-023 | Configurações | Rota separada; preservar estado temporário ao retornar |
| D-024 | Idioma em uso | Trocar idioma preserva valor e unidades; somente formatação/textos mudam |
| D-025 | Identificador | `io.github.lucasmm96.medida` |
| D-026 | Android mínimo | Android 7.0 / API 24 |
| D-027 | Orientação | Retrato prioritário, paisagem permitida |
| D-028 | Visual | Minimalista, azul, Material Design 3 |
| D-029 | Ícone | Conceito de setas de conversão em símbolo geométrico |
| D-030 | Erros de entrada | Erro discreto, sem modal |
| D-031 | Colagem | Interpretar conforme idioma/localidade ativa; não adivinhar outra localidade |
| D-032 | Zeros à esquerda | Manter durante digitação; normalizar ao perder foco |

## Decisões técnicas aprovadas

Aprovadas pelo responsável pelo produto em 2026-12-08, durante a Fase 0. As versões foram verificadas no registro npm, no `bundledNativeModules.json` do `expo@58.1.1` e no código efetivamente instalado — não foram presumidas.

| ID | Tema | Decisão |
|---|---|---|
| T-001 | SDK | Expo SDK 58 (`expo@~58.1.1`), com React Native 0.88.1 e React 19.3.0 |
| T-002 | Linguagem | TypeScript `~6.0.3` em modo `strict` (o npm tem 7.0.2; o template do SDK 58 fixa 6.0.3) |
| T-003 | Navegação | Expo Router `~58.0.34` |
| T-004 | Componentes | React Native Paper `5.15.5` (estável mais recente), adotado com validação empírica sob React Native 0.88 / React 19.3 |
| T-005 | Preferências | AsyncStorage `2.2.0`, versão empacotada pelo SDK 58; instalação prevista para a Fase 3 |
| T-006 | Testes | Jest 30 + `jest-expo` + React Native Testing Library 14 |
| T-007 | Validação de build | Validar o build Android localmente, com o Android SDK da máquina |

Aprovadas pelo responsável pelo produto em 2026-12-11, no fechamento da Fase 0, após a auditoria de manifesto e de dependências:

| ID | Tema | Decisão |
|---|---|---|
| T-008 | Permissões Android | Remover as cinco permissões herdadas do template Expo — `INTERNET`, `SYSTEM_ALERT_WINDOW`, `VIBRATE`, `READ_EXTERNAL_STORAGE` e `WRITE_EXTERNAL_STORAGE` — por meio de `android.blockedPermissions` |
| T-009 | Permissões mantidas | Manter `ACCESS_LOCAL_NETWORK` restrita às variantes de desenvolvimento (uso do Metro) e manter a permissão interna `DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION` do AndroidX |
| T-010 | Backup | Definir explicitamente `android.allowBackup=false` |
| T-011 | Dependências | Alinhar ao Expo SDK 58 os cinco pacotes divergentes: `expo` `~58.1.2`, `expo-router` `~58.0.35`, `expo-status-bar` `~58.0.6`, `react-native` `0.88.2` e `react-native-screens` `~4.31.0`. Nenhum outro pacote foi alterado |

T-011 atualiza as versões fixadas em T-001 (`expo`) e T-003 (`expo-router`); o SDK Expo 58 e o React Native 0.88 permanecem os mesmos, apenas em patch mais recente.

Aprovadas pelo responsável pelo produto em 2026-12-11, durante a Fase 1, para fechar as pendências matemáticas que bloqueavam o motor:

| ID | Tema | Decisão |
|---|---|---|
| T-012 | Parsing localizado | Parsing **estrito**. O separador de milhar só é aceito em posição válida de agrupamento (primeiro grupo de 1 a 3 dígitos, grupos seguintes com exatamente 3); no máximo um separador decimal; nenhum caractere fora dos dígitos e dos dois separadores da localidade ativa. A localidade ativa nunca é inferida do texto (D-031). Resolve P-003 |
| T-013 | Limites de entrada | **Sem teto artificial de magnitude.** O domínio é o `double` IEEE-754 finito. São recusados apenas: entrada ou resultado não finito (estouro), negativos fora de temperatura (D-016) e temperatura abaixo do zero absoluto. Resolve P-004 |
| T-014 | Arredondamento de apresentação | Até 8 algarismos significativos (D-014) com empates resolvidos **meio para cima**, isto é, para longe do zero. Coincide com `Number.prototype.toPrecision` e com o padrão `halfExpand` do ECMAScript/Intl, evitando divergência caso `Intl` venha a ser adotado. Resolve P-005 |
| T-015 | Nomes localizados no catálogo | O catálogo da Fase 1 inclui o nome completo em pt-BR e em inglês das 33 unidades, além do identificador e do símbolo. Resolve P-007 |
| T-016 | Forma da notação científica | Apresentada como `1,2345679 × 10⁻⁷`: sinal de multiplicação `×` (U+00D7) e expoente em dígitos sobrescritos (U+2070–U+2079 e U+207B), com o separador decimal da localidade ativa na mantissa. A escolha entre forma decimal e científica é feita sobre o valor **já arredondado** |
| T-017 | Notação científica na entrada | **Recusada.** `e`, `E` e `×` não são dígitos nem separadores da localidade ativa, então a entrada é inválida. Consequência registrada: a inversão (D-017) não pode reusar o texto em notação científica e usa a forma decimal equivalente |

Duas ressalvas registradas junto de T-016, para não serem tomadas como verificadas:

- A cobertura dos glifos sobrescritos (U+2070–U+2079, U+207B) pela fonte do Android **não foi verificada**: não há arquivos de fonte, emulador ou dispositivo no ambiente atual. Precisa de conferência em dispositivo antes da publicação.
- A forma `1,2345679 × 10⁻⁷` é reversível: trocá-la é alteração de uma única função em `src/core/number-format/format.ts`.

Decisões de implementação tomadas durante a Fase 0 e registradas em `.ai/specs/TECHNICAL.md` §13.5 (reversíveis, sujeitas a revisão): adoção de Continuous Native Generation, omissão do suporte a web e desativação do React Compiler experimental.

## Propostas técnicas ainda não ratificadas

Estas propostas não devem ser tratadas como requisitos irrevogáveis:
- `useReducer` para o estado temporário da conversão (Fase 1/2).
- Expo Localization e APIs `Intl` (Fase 3).
- Expo Clipboard (Fase 2).

A adoção depende da validação de compatibilidade, documentação e necessidade real.

## Pendências que exigem validação ou decisão

| ID | Assunto | Próxima ação |
|---|---|---|
| ~~P-001~~ | Versões de Expo, React Native, React e Node | **Resolvida** em 2026-12-08 (T-001) |
| ~~P-002~~ | Compatibilidade React Native Paper | **Resolvida** em 2026-12-08 (T-004): validada por teste sob RN 0.88 / React 19.3 |
| ~~P-013~~ | Versão de JDK para o build Android | **Resolvida** em 2026-12-11: o ambiente Coder usa Temurin JDK **17.0.21.1+2**, com o qual o build Android foi validado |
| ~~P-014~~ | **Bloqueador:** build Android falha por `MAX_PATH` do Windows | **Resolvida** em 2026-12-11: o bloqueio é específico do Windows e não se aplica ao ambiente Linux atual, onde o build Android conclui com sucesso — `BUILD SUCCESSFUL` em 9m32s, exit code 0 (`.ai/specs/TECHNICAL.md` §14.7.1) |
| ~~P-015~~ | Permissões desnecessárias no manifesto | **Resolvida** em 2026-12-11 (T-008, T-009, T-010): as cinco permissões foram bloqueadas e `allowBackup=false` definido. Verificado nos manifestos mesclados das duas variantes e no APK: a variante `release` fica apenas com `DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`. Ver a ressalva sobre `SYSTEM_ALERT_WINDOW` na variante `debug` em `.ai/specs/TECHNICAL.md` §14.8.4 |
| P-016 | `userInterfaceStyle` sem efeito sem `expo-system-ui` | Instalar `expo-system-ui` ao implementar tema (Fase 3, SET-002) |
| ~~P-003~~ | Parsing de números localizados e colagem ambígua | **Resolvida** em 2026-12-11 (T-012): parsing estrito, com separador de milhar validado por posição |
| ~~P-004~~ | Limites máximos/mínimos de entrada | **Resolvida** em 2026-12-11 (T-013): sem teto artificial; apenas limites físicos e de finitude |
| ~~P-005~~ | Política exata de arredondamento nos empates | **Resolvida** em 2026-12-11 (T-014): meio para cima, para longe do zero |
| ~~P-007~~ | Nomes localizados completos das unidades | **Resolvida** em 2026-12-11 (T-015): nomes pt-BR e en no catálogo da Fase 1 |
| P-006 | Precisão interna e tolerâncias | **Parcialmente resolvida.** A parte obrigatória está implementada e documentada em `.ai/specs/TECHNICAL.md` §15.4: `double` de precisão plena, sem arredondamento intermediário, com tolerâncias por classe de conversão. Os **valores** das tolerâncias (relativa `1e-12`; piso absoluto `1e-9` em temperatura) foram propostos em 2026-12-11 e **aguardam ratificação** |
| P-008 | Fallback quando idioma do sistema não for pt-BR nem en | **Aberta, não bloqueia a Fase 1.** O motor recebe a localidade por parâmetro; a resolução do idioma do sistema pertence à Fase 3 (SET-003). Proposta registrada em 2026-12-11, ainda não aprovada: `pt`/`pt-BR` → pt-BR, `en*` → en, qualquer outro → `en` |
| P-009 | Paleta final e detalhes visuais | Revisar durante prototipação |
| P-010 | Target SDK exigido pela Play no lançamento | Reconfirmar na preparação de release |
| P-011 | Disponibilidade do application ID no Play Console | Verificar ao criar o app |
| P-012 | Política de privacidade e Data Safety | Preparar conforme comportamento final real |

## Como registrar novas decisões

Adicionar um ID sequencial, data, assunto, decisão literal aprovada e justificativa quando disponível. Não registrar como aprovada uma sugestão que ainda aguarda resposta.
