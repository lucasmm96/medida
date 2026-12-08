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
