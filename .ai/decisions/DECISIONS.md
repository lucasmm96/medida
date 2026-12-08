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

## Propostas técnicas ainda não ratificadas

Estas propostas não devem ser tratadas como requisitos irrevogáveis:
- Expo + React Native + TypeScript.
- Expo Router.
- React Native Paper / Material Design 3.
- `useReducer` para estado temporário.
- AsyncStorage para as duas preferências.
- Expo Localization e `Intl`.
- Expo Clipboard.
- Jest, jest-expo e React Native Testing Library.

A adoção depende da validação de compatibilidade, documentação e necessidade real.

## Pendências que exigem validação ou decisão

| ID | Assunto | Próxima ação |
|---|---|---|
| P-001 | Versões de Expo, React Native, React e Node | Verificar matriz oficial atual antes do setup |
| P-002 | Compatibilidade React Native Paper | Validar com a versão RN escolhida |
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
