# Métricas e indicadores — Folha de Pagamento

| Indicador | Resultado | Base |
| --- | --- | --- |
| Testes unitários | 13/13 aprovados | JUnit, incluindo cálculo, serviço e validação das credenciais administrativas |
| Integração Java | 3/3 aprovados | Dois testes MVC e um teste com JPA e H2 |
| Cobertura só com testes unitários | 62,16% (69/111) das linhas | JaCoCo sobre o backend Java. Abaixo dos 80% recomendados. |
| Cobertura com unitários e integração | Linhas 100% (111/111). Instruções 100% (566/566). Ramos 93,75% (15/16). | JaCoCo sobre o mesmo código. A cobertura combinada ultrapassou a meta de 80% de linhas. |
| Aceitação | 34/34 aprovados nos relatos | 32 da rodada de referência e 2 da validação complementar |
| Requisitos funcionais | 16/16 com evidência nos casos registrados | Matriz da seção 6.12 |
| Requisitos não funcionais | 7 com evidência de execução, 3 com avaliação qualitativa | Matriz da seção 6.12 |
| Defeitos e lacunas de verificação | 6 identificados e 6 tratados neste registro | Seção 6.6 |
| Compatibilidade | 4/4 combinações aprovadas | Windows e Ubuntu, Chrome e Firefox |
| Desempenho local | 90/90 operações abaixo de 2 s | 30 cadastros, 30 consultas e 30 cálculos |

No ensaio local, o P95 foi de **18,2 ms** para cadastro, **9,5 ms** para consulta e **7,4 ms** para cálculo. O cenário medido usou uma base de 1 a 31 colaboradores. Consulte o [ambiente do ensaio](../04_Testes/relatorio-migracao-moderna.md#compatibilidade-e-desempenho).
