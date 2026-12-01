# Plano de Garantia de Qualidade

## 8 Plano de Garantia de Qualidade (PGQ)

O plano de garantia de qualidade (PGQ), estabelece práticas para prevenir, identificar e corrigir defeitos durante o desenvolvimento. Sendo seu objetivo garantir que o sistema atenda os requisitos documentados, preservar os dados dos colaboradores e executar corretamente os cálculos das três categorias de remuneração.

### 8.1 Padrões de codificação

O código deverá respeitar a arquitetura em camadas apresentada no projeto. No backend, os controladores receberão as requisições, os serviços executarão regras de negócio e os repositórios realizarão o acesso aos dados. No frontend, componentes, páginas de serviços de comunicação com a API deverão possuir responsabilidades definidas.

Será adotado os seguintes padrões:

- Utilização de nomes descritivos e consistentes para classes, métodos, variáveis e componentes.

- Em Java:
    - **Classes** em *PascalCase* e nomes contendo substantivos. Exemplo: `Administrador` e `ColaboradorPadrao`.
    - **Métodos e Atributos** em *camelCase* e nomes contendo verbos. Exemplo: `cadastrarColaborador()` e `removerColaborador()`.
    - **Constantes** em *UPER_SNAKE_CASE*. Exemplo: `SALARIO_MINIMO`.
- Em React: 
    - **Componentes** em *PascalCase* e **Variáveis** em *camelCase*.

- Identação com quatro espaços no Java e dois espaços no frontend.

- Métodos e componentes com responsabilidades delimitadas, evitando duplicação das regras de negócio.

- Evitar comentários. Código deve se explicar por si só.

- Validação das entradas no backend e mensagens claras na interface. A validação do frontend complementará a do servidor.

### 8.2 Controle de versões

O código, os testes e a documentação serão mantidas em um repositório no Github. A branch *main* representará a versão estável. Cada funcionalidade ou correção será desenvolvida em uma branch própria, por exemplo: `feature/cadastro-colaborador`.

Os commits deverão descrever a alteração realizada e, quando possível, indicar o requisito que está relacionado. As alterações serão integradas à branch principal por meio de solicitação de integração após a revisão e execução dos testes.

### 8.3 Processo de revisão técnica

Antes da integração, as alterações serão verificadas quanto a:
1. Atendimento aos requisitos e às regras de negócio relacionadas.
2. Correção dos cálculos e das validações.
3. Separação de responsabilidades e legibilidade do código.
4. Tratamento de erros, autenticação e integridade dos dados.
5. Adequação dos testes e atualização da documentação afetada.

O processo de revisão se dará pela utilização do checklist antes da integração. Os apontamentos deverão ser corrigidos ou justificados e registrados antes da aprovação.

### 8.4 Critérios de qualidade

| Critério | Forma de verificação |
|:---------|:---------------------|
| Correção funcional | Execução dos casos de teste vinculados aos RF001-RF016. |
| Confiabilidade dos cálculos | Comparação dos resultados com valores esperados calculados previamente conforme RN008-RN012. |
| Validação e integridade | Testes de entradas inválidas, matrícula duplicada e operações de persistência. |
| Controle de acesso | Verificação de login e de bloqueio das operações administrativas sem autenticação. |
| Usabilidade | Execução das tarefas principais, verificando clareza dos campos, mensagens e confirmações. |
| Manutenabilidade e extensibilidade | Revisão da modularização e do isolamento das regras de remuneração. |
| Compatibilidade | Execução nos ambientes definidos no plano de testes. |
| Desempenho | Medição das operações de cadastro, consulta e cálculo no cenário de referência |

### 8.5 Métricas adotadas

As seguintes metas são propostas para tornar a avaliação objetiva:

| Métrica | Cálculo ou registro | Meta proposta |
|:--------|:--------------------|:--------------|
| Cobertura dos requisitos funcionais por testes | RF com ao menos um caso associado / 16 * 100 | 100% |
| Execução dos testes planejados | Casos executados / casos planejados * 100 | 100% |
| Taxa de aprovação dos testes | Casos aprovados / casos executados * 100 | 100% |
| Tempo de resposta | Tempo entro envio da operação e recebimento da resposta completa | Até 2 segundos em pelo menos 29 de 30 medições de cada operação |

O cenário de desempenho deverá registrar hardware, sistema operacional, navegador e versões.

### 8.6 Critérios de aprovação

A versão será considerada aprovada quando:

- Todos os requisitos funcionais previstos estiverem implementados e vinculados aos testes.

- Todos os casos obrigatórios estiverem executados e aprovado.

- Os cálculos das três categorias e o total consolidado corresponderem aos resultados esperados.

- Não existirem defeitos críticos em aberto.

- Os critérios de qualidade e as metas acordadas estiverem atendidas.

## 8.7 Plano de Testes

### 8.7.1 Escopo

Os testes irão abranger a autenticação, cadastro, consulta, alteração, exclusão de colaboradores, pesquisa, filtros, ordenação, validação dos dados, cálculo, detalhamento da remuneração, emissão da folha individual, consolidada, totalização, persistência e integridade dos registros.

Também serão verificadas usabilidade, compatibilidade, organização do código, extensibilidade e desempenho conforme os critérios definidos no PGQ. 

### 8.7.2 Estratégia

Os testes serão realizados de forma incremental. As funções de cálculo e validação serão verificadas por testes unitários. A comunicação entre API, serviços e banco será avaliada por testes de integração. Os fluxos completos serão verificados na interface web.

Serão utilizados dados válidos, dados inválidos e valores limite, como salário zero, comissão de 0% e 100% e quantidades negativas. Após correções, os testes afetados e os principais fluxos de regressão serão executados novamente.

### 8.7.3 Níveis de teste

| Nível | Objetivo | Exemplos |
|:------|:---------|:---------|
| Unitário | Verificar regras isoladas. | Fórmulas salariais, comissão padrão e validações. |
| Integração | Verificar a colaboração entre componentes e banco. | Cadastro pela API, matrícula única e persistência das alterações. |
| Sistema | Verificar o comportamento completo da aplicação. | Login, cadastro pela interface e geração da folha. |
| Aceitação | Confirmar atendimento aos requisitos do projeto. | Execução dos fluxos principais pelo responsável pela validação. |

### 8.7.4 Ambiente

O ambiente conterá o frontend React, o backend Java com Spring Boot, Maven e uma instância MySQL exclusiva para testes. As versões utilizadas, os procedimentos de inicialização e a preparação dos dados deverão ser documentados.

Os testes de compatibilidade serão executados em Windows 10 ou superior e em uma distribuição Linux identificada no relatório, utilizando versões registradas de Chrome e Firefox. Os testes de integração de persistência usarão MySQL, evitando assumir que um banco substituto reproduz seu comportamento.

O conjunto de dados contemplará as três categorias, valores zero, limites de comissão e matrículas distintas. Não serão necessárias APIs externas para executar os fluxos de negócio.

### 8.7.5 Ferramentas

| Ferramenta proposta | Finalidade |
|:--------------------|:-----------|
| JUnit e recursos de teste do Spring Boot | Testes unitários e de integração do backend. |
| Mockito | Simulação de dependências em testes unitários, quando necessário. |
| Bruno | Verificação de requisições e respostas da API. |
| Chrome e Firefox, com ferramentas de desenvolvimento | Testes manuais, inspeção de falhas e medições. |

### 8.7.6 Critérios de entrada e saída

**Entrada:** requisitos e resultados esperados disponíveis, funcionalidade implementada, aplicação inicializando sem erros, banco preparado, dados e credenciais fictícios disponíveis. Os cenários dependentes de decisões pendentes só poderão ser aprovados após a definição da regra correspondente.

**Saída:** todos os casos previstos executados, resultados e evidências registrados, defeitos classificados, correções submetidas a reteste, regressão dos fluxos principais concluída, ausência de defeitos críticos.

### 8.7.7 Critérios de aprovação

Um caso será aprovado quando todos os resultados esperados forem observados. Será reprovado quando o resultado for diferente do esperado e bloqueado quando uma dependência impedir sua execução.

A aprovação global dependerá dos critérios do PGQ.
