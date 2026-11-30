# Relatório de testes do sistema de folha de pagamento

Nas execuções de **30/11/2026**, o sistema teve **32 dos 32 casos planejados aprovados (100%)** nos ambientes registrados. Os oito casos restantes foram concluídos com verificações da interface, reinicialização do backend, compatibilidade e desempenho.

## Escopo e ambiente

- **Versão avaliada:** commit `f728e34`, branch `interface-classica`.
- **Ambiente:** Windows build 26300 com Docker Desktop, Java Temurin 21.0.13.1, Node.js 24.21.0 e MySQL 8.4.13 em contêiner Linux x86-64.
- **Dados e execução:** automação local com dados fictícios em instâncias de teste separadas. Os cenários de interface foram executados em Chrome 158.0.8127.37, em modo headless.

## Evidências por nível de teste

| Nível | Execução | Resultado |
|---|---|---|
| Unitário | Maven e JUnit, classe `RemuneracaoTest` | 7 testes aprovados, sem falhas ou erros. A execução conferiu as três fórmulas, o total, os limites da comissão, o arredondamento em centavos e a produção sem adicional. |
| Integração | [Suíte da API com MySQL](../frontend/test/api.mjs) | 1 teste agregado aprovado, com verificações de autenticação, validação, manutenção e emissão. |
| Sistema | [Suíte de interface com Chrome e MySQL](../frontend/test/interface.mjs) | 19 casos aprovados. A suíte cobre autenticação, campos inválidos, consulta da grade, exclusão e emissão. |
| Persistência | [Suíte de operações](../frontend/test/operacao.mjs), com reinicialização do backend | P001 permaneceu no mesmo banco, com salário base e final de R$ 2.500,00. |
| Compatibilidade | [Suíte de navegadores](../frontend/test/compatibilidade.mjs) | Login, cadastro, pesquisa e emissão de folha individual passaram nas quatro combinações. |
| Desempenho | [Suíte de operações](../frontend/test/operacao.mjs), com 30 amostras por operação | As 90 operações devolveram os resultados esperados e ficaram dentro do limite de 2 segundos. |

### Conferência da folha de referência

| Matrícula | Colaborador | Categoria | Salário base | Adicional | Salário final |
|---|---|---|---:|---:|---:|
| P001 | Ana | Padrão | R$ 2.000,00 | R$ 0,00 | R$ 2.000,00 |
| C001 | Bruno | Comissionado | R$ 2.000,00 | R$ 1.000,00 | R$ 3.000,00 |
| Q001 | Carla | Por produção | R$ 1.500,00 | R$ 500,00 | R$ 2.000,00 |
| | | **Total** | **R$ 5.500,00** | **R$ 1.500,00** | **R$ 7.000,00** |

A folha individual de Bruno exibiu R$ 3.000,00. A folha consolidada e o resumo exibiram o mesmo total de R$ 7.000,00.

## Resultado por caso

A aprovação se refere à camada exercitada. Os procedimentos e requisitos associados estão no [plano de testes](requisitos.md#88-especificação-de-casos-de-teste).

| ID | Cenário | Situação | Resultado observado ou etapa pendente |
|---|---|---|---|
| CT001 | Login válido | Aprovado | A API autenticou o usuário e liberou as operações administrativas. |
| CT002 | Login inválido | Aprovado | O formulário exibiu a mensagem de credenciais inválidas. A consulta protegida continuou bloqueada. |
| CT003 | Acesso sem autenticação | Aprovado | O sistema exibiu o login. A API recusou consulta e cadastro sem sessão e a base permaneceu vazia. |
| CT004 | Cadastro padrão | Aprovado | A API aceitou P001 com salário final de R$ 2.000,00. |
| CT005 | Cadastro comissionado | Aprovado | A API aceitou C001 com salário final de R$ 3.000,00. |
| CT006 | Cadastro por produção | Aprovado | A API aceitou Q001 com salário final de R$ 2.000,00. |
| CT007 | Matrícula duplicada | Aprovado | O formulário informou a duplicidade e o cadastro original de Ana foi preservado. |
| CT008 | Nome obrigatório | Aprovado | O navegador sinalizou o campo vazio. A API recusou a entrada e preservou a base. |
| CT009 | Salário base negativo | Aprovado | O navegador sinalizou o campo. A API recusou −R$ 0,01 e preservou a base. |
| CT010 | Salário base zero | Aprovado | A API aceitou o cadastro e retornou salário final de R$ 0,00. |
| CT011 | Vendas negativas | Aprovado | O navegador sinalizou o campo. A API recusou −R$ 0,01 e preservou a base. |
| CT012 | Comissão fora da faixa | Aprovado | O navegador sinalizou os dois limites inválidos. A API recusou −0,01% e 100,01% e preservou a base. |
| CT013 | Limites válidos da comissão | Aprovado | As taxas de 0% e 100% produziram R$ 2.000,00 e R$ 12.000,00. |
| CT014 | Comissão padrão | Aprovado | Sem taxa informada, a comissão de 5% produziu salário final de R$ 2.500,00. |
| CT015 | Quantidade negativa | Aprovado | O navegador sinalizou a quantidade. A API recusou −1 unidade e preservou a base. |
| CT016 | Valor unitário negativo | Aprovado | O navegador sinalizou o valor unitário. A API recusou −R$ 0,01 e preservou a base. |
| CT017 | Alteração e recálculo | Aprovado | Dobrar as vendas do comissionado elevou o salário final para R$ 4.000,00. |
| CT018 | Validação na alteração | Aprovado | A alteração para salário base negativo foi recusada. O salário final anterior de R$ 4.000,00 foi preservado. A integração usou C001 como registro de referência. |
| CT019 | Cancelamento da exclusão | Aprovado | O diálogo fechou ao cancelar. P001 permaneceu na grade e na consulta da API. |
| CT020 | Exclusão confirmada | Aprovado | Após a confirmação no diálogo, P001 saiu da grade e da folha consolidada seguinte. |
| CT021 | Listagem | Aprovado | A grade exibiu as três matrículas com nomes, categorias e salários finais correspondentes. |
| CT022 | Pesquisa por nome e matrícula | Aprovado | A busca por Ana retornou apenas P001. A busca por C001 retornou apenas C001. |
| CT023 | Pesquisa sem resultados | Aprovado | A busca por X999 esvaziou a grade e exibiu a mensagem de ausência de resultados. |
| CT024 | Filtro por categoria | Aprovado | Padrão, comissionado e por produção retornaram, respectivamente, P001, C001 e Q001. |
| CT025 | Ordenação | Aprovado | Nome e matrícula seguiram suas sequências ascendentes. A ordem por remuneração exibiu primeiro os dois salários de R$ 2.000,00 e depois o de R$ 3.000,00. |
| CT026 | Detalhamento da remuneração | Aprovado | O detalhamento exibiu as bases de cálculo e adicionais de R$ 1.000,00 para Bruno e R$ 500,00 para Carla. |
| CT027 | Folha individual | Aprovado | A folha exibiu apenas C001, com nome, categoria e salário final de R$ 3.000,00. |
| CT028 | Folha consolidada e resumo | Aprovado | A folha exibiu as três matrículas uma vez cada. A folha e o resumo mostraram R$ 7.000,00. |
| CT029 | Persistência após reinicialização | Aprovado | Após reiniciar o backend sem limpar o banco, uma nova sessão consultou P001 com salário base e final de R$ 2.500,00. |
| CT030 | Produção sem adicional | Aprovado | Quantidade zero e valor unitário zero produziram R$ 1.500,00 em ambas as tentativas. |
| CT031 | Compatibilidade | Aprovado | Login, cadastro, consulta e emissão passaram em Chrome e Firefox, no Windows e no Ubuntu. |
| CT032 | Tempo de resposta | Aprovado | No cenário local, cadastro, consulta e cálculo tiveram 30 de 30 medições de até 2 segundos. Todas as respostas verificadas estavam corretas. |

## Matriz de compatibilidade

Cada combinação executou o mesmo roteiro no navegador em modo headless, com um cadastro fictício exclusivo e conferência do total de R$ 2.000,00 na folha individual. O Ubuntu foi executado em contêiner e o Firefox foi fornecido pelo Playwright.

| Sistema | Navegador | Versão | Resultado |
|---|---|---|---|
| Windows build 26300 | Chrome | 158.0.8127.37 | Aprovado |
| Windows build 26300 | Firefox | 146.0.1 | Aprovado |
| Ubuntu 24.04.3 LTS | Chrome | 158.0.8127.88 | Aprovado |
| Ubuntu 24.04.3 LTS | Firefox | 146.0.1 | Aprovado |

## Medições de desempenho

O cliente Node.js em Windows build 26300 fez requisições HTTP locais através do frontend no Docker Desktop. A máquina usava Intel Core Ultra 5 235 e 31,5 GiB de RAM detectada. A medição vai do início da operação à leitura da resposta completa. O cadastro inclui a solicitação do token CSRF. O cálculo usa a emissão da folha individual. A base cresceu de 1 para 31 colaboradores durante a execução.

| Operação | Até 2 s | Mediana | Percentil 95 | Máximo |
|---|---:|---:|---:|---:|
| Cadastro | 30/30 | 12,2 ms | 17,7 ms | 108,4 ms |
| Consulta | 30/30 | 6,5 ms | 7,9 ms | 8,3 ms |
| Cálculo | 30/30 | 4,8 ms | 6,7 ms | 16,3 ms |

## Situação da homologação

Todos os casos CT001 a CT032 foram executados e aprovados nos cenários registrados. O desempenho foi medido com requisições locais e uma base de até 31 colaboradores. O aceite formal da equipe permanece como etapa de homologação.

## Reprodução

Os comandos das suítes unitária, de integração, de interface, de operação e de compatibilidade estão no [README](../README.md), junto com as variáveis de ambiente e a preparação do banco descartável.

## Validação complementar de matrícula e nome

Os casos CT033 e CT034 passaram na API com MySQL e na interface com Chrome, em uma instância descartável. Esta execução complementa os 32 casos da rodada de referência acima.

| Caso | Resultado | Evidência |
|---|---|---|
| CT033 | Aprovado | O formulário e a API rejeitaram `A12345`, `1234` e `1234567`. A API rejeitou alterações com esses formatos e com hífen, preservou o cadastro original e aceitou `123456` e uma matrícula de seis dígitos com zero à esquerda. |
| CT034 | Aprovado | O formulário sinalizou o nome com número. A API recusou o formato no cadastro e na alteração, preservou o cadastro original e aceitou João da Silva. |
