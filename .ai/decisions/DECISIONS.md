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
| P-013 | Versão de JDK para o build Android | Definir JDK 17 ou aceitar o JBR 25 do Android Studio, conforme o desfecho de P-014 |
| P-014 | **Bloqueador:** build Android falha por `MAX_PATH` do Windows | Escolher a correção: caminho curto para o repositório, exclusão de `reanimated`/`worklets` do autolinking, ou outra. Impede concluir SETUP-008 |
| P-015 | Permissões desnecessárias no manifesto (`SYSTEM_ALERT_WINDOW`, `INTERNET`, `VIBRATE`, `READ`/`WRITE_EXTERNAL_STORAGE`) | Decidir se devem ser removidas via `android.blockedPermissions`; auditar na Fase 4 (QA-005) |
| P-016 | `userInterfaceStyle` sem efeito sem `expo-system-ui` | Instalar `expo-system-ui` ao implementar tema (Fase 3, SET-002) |
| P-003 | Parsing de números localizados e colagem ambígua | Propor regra determinística e pedir aprovação |
| P-004 | Limites máximos/mínimos de entrada | Definir por categoria com base técnica |
| P-005 | Política exata de arredondamento nos empates | Especificar e testar |
| P-006 | Precisão interna e tolerâncias | Definir estratégia e critérios de teste |
| P-007 | Nomes localizados completos das unidades | Consolidar pt-BR e inglês |
| P-008 | Fallback quando idioma do sistema não for pt-BR nem en | Definir comportamento |
| P-009 | Paleta final e detalhes visuais | Revisar durante prototipação |
| P-010 | Target SDK exigido pela Play no lançamento | Reconfirmar na preparação de release |
| P-011 | Disponibilidade do application ID no Play Console | Verificar ao criar o app |
| P-012 | Política de privacidade e Data Safety | Preparar conforme comportamento final real |

## Como registrar novas decisões

Adicionar um ID sequencial, data, assunto, decisão literal aprovada e justificativa quando disponível. Não registrar como aprovada uma sugestão que ainda aguarda resposta.
