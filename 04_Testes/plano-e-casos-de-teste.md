# Plano e casos de teste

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

## 8.8 Especificação de Casos de Teste

Os casos abaixo estão planejados e ainda não possuem resultado de execução. Salvo indicação contrária, a aplicação e o banco deverão estar disponíveis e o administrador autenticado. Cada caso utilizará uma base restaurada ou registros exclusivos para evitar interferência entre execuções.

**Dados de referência:** colaborador padrão 020001, salário base de R$ 2.000,00; comissionado 010001, base de R$ 2.000,00, vendas de R$ 10.000,00 e comissão de 10%; por produção 030001, base de R$ 1.500,00, quantidade 100 e valor unitário de R$ 5,00. As remunerações esperadas são, respectivamente, R$ 2.000,00, R$ 3.000,00 e R$ 2.000,00; total de R$ 7.000,00.

### 8.8.1 Autenticação e cadastro

| ID | Objetivo e rastreabilidade | Pré-condição e dados | Procedimento | Resultado esperado |
|:---|:---------------------------|:---------------------|:-------------|:-------------------|
| CT001 | Login válido — RF016, RNF010 | Administrador cadastrado; sem sessão ativa. | Informar usuário e senha corretos e entrar. | Autenticação aceita e funcionalidades administrativas acessíveis. |
| CT002 | Login inválido — RF016, RNF010 | Sem sessão ativa. | Informar usuário válido e senha incorreta; tentar acessar funcionalidade protegida. | Login recusado e acesso administrativo bloqueado. |
| CT003 | Acesso direto sem autenticação — RNF010 | Sem sessão ativa. | Acessar uma rota administrativa e enviar diretamente uma requisição de cadastro à API. | Interface exige autenticação; API rejeita a operação; nenhum registro criado. |
| CT004 | Cadastro padrão — RF001, RF004, RN010 | Matrícula 020001 inexistente. | Cadastrar 020001, nome Ana, base 2.000 e categoria padrão; consultar. | Registro salvo com os dados informados e remuneração de R$ 2.000,00. |
| CT005 | Cadastro comissionado — RF005, RF011, RN011 | Matrícula 010001 inexistente. | Cadastrar 010001, nome Bruno, base 2.000, vendas 10.000 e comissão 10%. | Registro salvo e remuneração de R$ 3.000,00. |
| CT006 | Cadastro por produção — RF006, RF011, RN012 | Matrícula 030001 inexistente. | Cadastrar 030001, nome Carla, base 1.500, quantidade 100 e valor unitário 5. | Registro salvo e remuneração de R$ 2.000,00. |
| CT007 | Matrícula duplicada — RN001, RNF002, RNF007 | 020001 já cadastrado. | Tentar cadastrar outra pessoa com matrícula 020001. | Operação rejeitada; registro original preservado; mensagem informa duplicidade. |
| CT008 | Nome obrigatório — RN002, RNF002 | Matrícula nova e demais dados válidos. | Tentar salvar deixando o nome vazio. | Cadastro rejeitado e campo obrigatório indicado. |
| CT009 | Salário negativo — RN003, RNF002 | Matrícula nova e demais dados válidos. | Informar salário base de -0,01 e salvar. | Operação rejeitada e nenhum registro criado. |
| CT010 | Salário zero — RN003, RN010 | Matrícula nova; categoria padrão. | Cadastrar com salário base zero. | Cadastro aceito e remuneração de R$ 0,00. |
| CT011 | Vendas negativas — RN004 | Categoria comissionada e demais dados válidos. | Informar vendas de -0,01 e salvar. | Operação rejeitada e valor de vendas sinalizado. |
| CT012 | Comissão fora da faixa — RN005 | Categoria comissionada; demais dados válidos. | Tentar salvar com -0,01%; repetir com 100,01%. | As duas tentativas são rejeitadas e não persistem. |
| CT013 | Limites válidos da comissão — RN005, RN011 | Base 2.000 e vendas 10.000. | Cadastrar com 0%; repetir em registro distinto com 100%. | Ambas aceitas; remunerações de R$ 2.000,00 e R$ 12.000,00. |
| CT014 | Comissão padrão — RF005, RN009, RN011 | Base 2.000 e vendas 10.000. | Deixar o percentual sem preenchimento e salvar. | Sistema atribui 5% e calcula R$ 2.500,00. |
| CT015 | Quantidade negativa — RN006 | Categoria por produção e demais dados válidos. | Informar quantidade -1 e salvar. | Operação rejeitada e quantidade sinalizada. |
| CT016 | Valor unitário negativo — RN007 | Categoria por produção e demais dados válidos. | Informar valor unitário de -0,01 e salvar. | Operação rejeitada e valor sinalizado. |

### 8.8.2 Manutenção e consultas

| ID | Objetivo e rastreabilidade | Pré-condição e dados | Procedimento | Resultado esperado |
|:---|:---------------------------|:---------------------|:-------------|:-------------------|
| CT017 | Alteração e recálculo — RF002, RF011 | 010001 com dados de referência. | Alterar vendas de 10.000 para 20.000; salvar e consultar novamente. | Dados persistidos e remuneração recalculada para R$ 4.000,00. |
| CT018 | Validação na alteração — RF002, RN003, RNF007 | 020001 com base 2.000. | Tentar alterar a base para -1 e consultar novamente. | Alteração rejeitada; base anterior de R$ 2.000,00 preservada. |
| CT019 | Cancelamento da exclusão — RF003 | 020001 cadastrado. | Solicitar exclusão e cancelar a confirmação. | Colaborador permanece cadastrado e aparece na consulta. |
| CT020 | Exclusão confirmada — RF002, RF003 | 020001 cadastrado. | Solicitar exclusão, confirmar e consultar a lista. | Registro excluído e ausente da lista e da folha atual gerada posteriormente. |
| CT021 | Listagem — RF007 | Três colaboradores de referência cadastrados. | Abrir a consulta de colaboradores. | Os três aparecem com dados cadastrais e remuneratórios corretos. |
| CT022 | Pesquisa por nome e matrícula — RF008 | Dados de referência cadastrados. | Pesquisar o nome exato Ana; depois a matrícula 010001. | Cada busca retorna o colaborador correspondente. |
| CT023 | Pesquisa sem resultados — RF008, RNF001 | Nenhum registro com matrícula 999999. | Pesquisar 999999. | Lista sem resultados e mensagem compreensível, sem erro de aplicação. |
| CT024 | Filtro por categoria — RF009 | Dados de referência cadastrados. | Selecionar cada uma das três categorias, uma por vez. | Em cada seleção aparecem apenas os colaboradores da categoria escolhida. |
| CT025 | Ordenação — RF010 | Dados de referência cadastrados. | Ordenar por nome, matrícula e salário final no sentido disponibilizado pela interface. | Nome e matrícula seguem a ordem correspondente; salário segue ordem numérica, mantendo empates sem exigir desempate não especificado. |
| CT026 | Detalhamento da remuneração — RF012 | 010001 e 030001 com dados de referência. | Abrir o detalhamento de cada colaborador. | 010001 mostra base 2.000, vendas 10.000, comissão 10%, adicional 1.000 e total 3.000; 030001 mostra base 1.500, quantidade 100, valor 5, adicional 500 e total 2.000. |

### 8.8.3 Folha, persistência e desempenho

| ID | Objetivo e rastreabilidade | Pré-condição e dados | Procedimento | Resultado esperado |
|:---|:---------------------------|:---------------------|:-------------|:-------------------|
| CT027 | Folha individual — RF013, RF014 | Dados de referência cadastrados. | Selecionar 010001 e emitir sua folha. | Documento ou visualização apresenta apenas 010001, com matrícula, nome, categoria e remuneração de R$ 3.000,00. |
| CT028 | Folha consolidada e resumo — RF013–RF015 | Somente os três registros de referência na base. | Emitir a folha consolidada e consultar o resumo. | Os três registros são apresentados uma vez cada; folha e resumo totalizam R$ 7.000,00. |
| CT029 | Persistência após reinicialização — RNF003, RNF007 | 020001 cadastrado com base alterada para 2.500. | Reiniciar o backend sem limpar o banco; autenticar e consultar 020001. | Dados permanecem disponíveis e remuneração é de R$ 2.500,00. |
| CT030 | Produção sem adicional — RN006, RN007, RN012 | Base 1.500; matrículas novas. | Cadastrar quantidade zero e valor 5; em outro registro, quantidade 100 e valor zero. | Ambos aceitos e com remuneração de R$ 1.500,00. |
| CT031 | Compatibilidade dos fluxos — RNF009 | Ambientes Windows, Linux e navegadores definidos no plano. | Em cada combinação, realizar login, cadastro, consulta e emissão da folha. | Fluxos concluídos, sem falhas que impeçam o uso; versões e evidências registradas por combinação. |
| CT032 | Tempo de resposta — RNF005 | Cenário de desempenho do PGQ preparado e ambiente registrado. | Medir 30 execuções de cadastro, 30 de consulta e 30 de cálculo. | Em cada operação, pelo menos 29 das 30 medições ficam em até 2 segundos. Nenhuma resposta incorreta. Meta sujeita à confirmação da equipe. |
| CT033 | Formato da matrícula — RN013, RNF002 | Administrador autenticado e demais campos válidos. | Tentar cadastrar com A12345, 1234 e 1234567 e alterar um cadastro para 12-345. Cadastrar com matrículas numéricas inéditas 123456 e 004001. | Os formatos inválidos são rejeitados e o cadastro anterior permanece. As matrículas de seis dígitos são aceitas e os zeros iniciais são preservados. |
| CT034 | Formato do nome — RN014, RNF002 | Administrador autenticado e matrícula inédita para cadastro. | Tentar cadastrar e alterar um colaborador com o nome Ana 2. Cadastrar com o nome João da Silva. | O nome com número é rejeitado e o cadastro anterior permanece. O nome com letras acentuadas e espaços é aceito. |

Para cada execução, registrar: **ID do caso, versão/commit, ambiente, data, responsável, resultado obtido, situação (aprovado/reprovado/bloqueado), evidência e ocorrência associada**. Nos casos com múltiplas tentativas, registrar cada resultado; o caso só será aprovado se todas passarem. A cobertura de usabilidade, manutenibilidade e extensibilidade será complementada pelos checklists de revisão do PGQ.
