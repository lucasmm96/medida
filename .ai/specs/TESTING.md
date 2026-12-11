# Estratégia de testes e critérios de aceite — Medida

## 1. Objetivo

Validar integralmente as conversões suportadas, os estados de entrada, as regras de formatação, a persistência restrita de preferências e os fluxos essenciais da interface.

Não usar uma porcentagem arbitrária de cobertura como substituto para cobertura real dos comportamentos. O motor matemático deve ter cobertura abrangente de todas as combinações de unidades.

## 2. Matriz de conversões

| Categoria | Unidades | Combinações origem × destino |
|---|---:|---:|
| Comprimento | 8 | 64 |
| Massa | 6 | 36 |
| Temperatura | 3 | 9 |
| Volume | 5 | 25 |
| Velocidade | 4 | 16 |
| Área | 7 | 49 |
| **Total** | **33** | **199** |

Testar todas as combinações intra-categoria, incluindo conversões da unidade para ela mesma.

## 3. Testes do motor matemático

### 3.1 Catálogo
- Todas as categorias existem.
- Todas as unidades estão presentes uma única vez por categoria.
- Símbolos e identificadores estão corretos.
- Cada categoria tem o par padrão definido em `PRODUCT.md`.
- Não há conversões entre categorias diferentes.

### 3.2 Fatores e fórmulas
- Testar fatores de referência.
- Testar conversões diretas e inversas.
- Testar ida e volta dentro da tolerância definida.
- Testar valores zero, inteiros e decimais.
- Testar valores muito pequenos e muito grandes.
- Testar conversão de uma unidade para ela mesma.
- Temperatura: testar fórmulas entre todos os pares e equivalência de zero absoluto.

### 3.3 Limites e validação
- Negativos são rejeitados em todas as categorias exceto temperatura.
- Temperatura abaixo do zero absoluto é rejeitada.
- Resultado não finito nunca é exibido.
- Entrada fora dos limites definidos é sinalizada.
- Não produzir `NaN` ou `Infinity` na interface.
- Estados vazios e transitórios não produzem resultados artificiais.

### 3.4 Precisão
- Até 8 algarismos significativos na apresentação.
- Sem arredondamento intermediário.
- Zeros decimais desnecessários removidos.
- Inteiros sem casas inúteis.
- Notação científica abaixo de `10⁻⁶` e a partir de `10¹²`, exceto zero.
- Testar limites imediatamente abaixo, exatamente no limite e imediatamente acima.
- Definir tolerâncias numéricas por tipo de conversão, considerando ponto flutuante.

## 4. Parsing e formatação

Testar separadamente em `pt-BR` e `en`:
- separador decimal;
- separador de milhar;
- números inteiros e decimais;
- zeros à esquerda;
- entrada incompleta;
- texto inválido;
- colagem;
- normalização ao perder foco;
- formatação com até 8 algarismos significativos;
- notação científica;
- remoção de zeros finais.

Testar a mudança de idioma com uma conversão preenchida:
- valor numérico deve permanecer idêntico;
- unidades devem permanecer selecionadas;
- origem e resultado devem ser reformatados;
- significado da conversão não deve mudar.

Casos ambíguos de colagem devem seguir a política aprovada, sem inferência automática de localidade.

## 5. Testes de estado e interação

- Inicialização em Comprimento, Metro → Pé, campos vazios.
- Mudança de categoria preserva o texto/valor digitado e aplica par padrão.
- Mudança de unidade recalcula.
- Bottom sheet mostra somente unidades da categoria.
- Bottom sheet destaca a unidade selecionada e fecha nos gestos definidos.
- Inversão troca unidades e usa o resultado apresentado/arredondado como nova origem.
- Limpar remove origem e resultado.
- Copiar inclui número e símbolo da unidade.
- Confirmação de cópia é discreta.
- Campo destino não é editável.
- Navegar para configurações e voltar preserva o estado temporário.

## 6. Preferências

- Primeiro uso: idioma e tema automáticos.
- Selecionar pt-BR, en ou system.
- Selecionar light, dark ou system.
- Preferências sobrevivem ao reinício.
- Falha no armazenamento não bloqueia o app.
- Não persistir categoria, valores, unidades ou resultados.
- Alterar idioma não altera valor nem unidades.

## 7. Interface, acessibilidade e dispositivo

Verificar:
- Android API 24 e versão Android atual suportada;
- dimensões de tela pequenas e grandes;
- retrato e paisagem;
- densidades diferentes;
- fonte ampliada;
- TalkBack e rótulos acessíveis;
- contraste em tema claro/escuro;
- teclado numérico e comportamento do sinal negativo;
- bottom sheet com conteúdo rolável;
- ausência de corte ou sobreposição de controles.

## 8. Privacidade e operação offline

- Executar o app sem conexão de rede.
- Inspecionar código e dependências para garantir ausência de chamadas de rede.
- Inspecionar manifesto e permissões.
- Confirmar ausência de analytics, publicidade, telemetria e serviços em segundo plano.
- Confirmar que nenhum dado de conversão é persistido.
- Confirmar que somente preferências aprovadas são armazenadas.

## 9. Qualidade e entrega

Critérios mínimos:
- TypeScript sem erros.
- Lint sem erros.
- Testes automatizados pertinentes passando.
- Build Android de produção concluído.
- AAB gerado e inspecionado.
- Teste manual em emulador ou aparelho.
- Nenhum crash ou bloqueio nos fluxos principais.
- Documentação atualizada para refletir o código real.

Os comandos efetivos devem ser descobertos no projeto e registrados. Não alegar que um critério foi atendido se não foi verificado.

## 10. Tolerâncias numéricas efetivas

Definidas em `__tests__/core/tolerance.ts` e aplicadas por **classe de conversão**, conforme §3.4. Os valores foram propostos em 2026-12-11 e aguardam ratificação (P-006); a estratégia é a de PRODUCT.md §6.

| Classe | Tolerância | Justificativa |
|---|---|---|
| Linear | relativa `1e-12` | duas passagens pela unidade-base; o erro é proporcional ao valor |
| Temperatura | relativa `1e-12` com piso absoluto `1e-9` | cancelamento catastrófico perto do zero em °F, com intermediário em ~273 K |

O piso absoluto da temperatura foi **medido**: `1e-6 °F` convertido para °C e de volta difere do original em ~9,6e-15 absolutos, o que reprovaria uma tolerância puramente relativa de `1e-12` (erro relativo ~9,6e-9).

Pontos canônicos são verificados com igualdade **exata**, e não por tolerância: `0 °C = 32 °F`, `100 °C = 212 °F`, `−40 °C = −40 °F`, `37 °C = 98,6 °F`, `0 K = −273,15 °C = −459,67 °F` e as conversões de 1 unidade para a unidade-base com fator decimal exato. Quando a igualdade exata não vale — `36,6 °C` produz `97,88000000000004` em vez de `97,88` — o teste verifica a tolerância **e** registra que a diferença existe, para que ela não seja mascarada.

## 11. Comandos efetivos e estado da Fase 1

Comandos reais do projeto, executados em 2026-12-11 sobre o motor implementado:

| Comando | Resultado |
|---|---|
| `npm run typecheck` (`tsc --noEmit`) | sem erros |
| `npm run lint` (`expo lint`) | sem erros |
| `npm test` (`jest`) | 11 suítes, 109 testes, todos passando |

A independência do motor em relação à interface (§3.1 e critério "Motor independente de UI") é imposta por lint, não por convenção: `no-restricted-imports` com escopo em `src/core/**/*.ts` proíbe React, React Native, React DOM, Expo e os pacotes de UI. A regra foi verificada por execução — um import de `react-native` em `src/core` produz erro.

Ainda **não** verificado nesta fase, e que não deve ser declarado como atendido: execução em dispositivo ou emulador (§7), build Android de produção e AAB (§9), e a cobertura dos glifos sobrescritos da notação científica pela fonte do Android.
