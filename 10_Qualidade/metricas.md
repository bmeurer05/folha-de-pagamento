# Métricas e indicadores — Folha de Pagamento

| Indicador | Resultado | Base |
| --- | --- | --- |
| Testes unitários | 18/18 aprovados | Cálculo, serviço, controladores e credenciais administrativas |
| Integração Java | 3/3 aprovados | Dois testes MVC e um teste com JPA e H2 |
| Cobertura só com testes unitários | Linhas 81,25% (91/112). Ramos 100% (16/16). | JaCoCo sobre o backend Java. A meta recomendada de 80% de linhas foi atingida. |
| Cobertura com unitários e integração | Linhas 100% (112/112). Instruções 100% (570/570). Ramos 100% (16/16). | JaCoCo sobre o backend Java. |
| Aceitação | 34/34 aprovados nos relatos | 32 da rodada de referência e 2 da validação complementar |
| Requisitos funcionais | 16/16 com evidência nos casos registrados | Matriz da seção 6.12 |
| Requisitos não funcionais | 7 com evidência de execução, 3 com avaliação qualitativa | Matriz da seção 6.12 |
| Defeitos e lacunas de verificação | 6 identificados e 6 tratados neste registro | Seção 6.6 |
| Compatibilidade | 4/4 combinações aprovadas | Windows e Ubuntu, Chrome e Firefox |
| Desempenho local | 90/90 operações abaixo de 2 s | 30 cadastros, 30 consultas e 30 cálculos |

No ensaio local, o P95 foi de **18,2 ms** para cadastro, **9,5 ms** para consulta e **7,4 ms** para cálculo. O cenário medido usou uma base de 1 a 31 colaboradores. Consulte o [ambiente do ensaio](../04_Testes/relatorio-migracao-moderna.md#compatibilidade-e-desempenho).
