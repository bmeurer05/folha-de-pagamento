# Testes unitários — Folha de Pagamento

Os 18 testes unitários cobrem cálculo, serviço de colaboradores, controladores e configuração das credenciais.

| Grupo | Execuções | Verificação |
| --- | ---: | --- |
| Remuneração e totalização | 1 | Três categorias e total de R$ 7.000,00 |
| Comissão | 4 | Limites de 0% e 100% e arredondamento em torno de meio centavo |
| Produção | 2 | Quantidade zero e valor unitário zero mantêm o salário base |
| Serviço de colaboradores | 5 | Salário padrão, comissão, mudança de categoria, valor unitário obrigatório e emissão com exclusão |
| Controladores | 3 | Encaminhamento ao serviço simulado, dados da sessão e respostas de erro |
| Credenciais administrativas | 3 | Senha codificada, papel administrativo e rejeição de usuário ou senha em branco |

O teste de delegação confere as chamadas ao serviço simulado. Os testes MVC e de integração com banco verificam as rotas com autenticação, validação e persistência.

Na execução com `mvn clean verify`, passaram 18 testes unitários e 3 de integração. Os testes unitários cobriram 81,25% (91/112) das linhas do backend e 100% (16/16) dos ramos. A medição combinada cobriu 100% (112/112) das linhas, 100% (570/570) das instruções e 100% (16/16) dos ramos. Consulte o [relatório combinado](../04_Testes/cobertura-jacoco/index.html), o [relatório dos unitários](../04_Testes/cobertura-somente-unitarios/index.html) e as [saídas do Surefire](../04_Testes/execucao-unitaria).
