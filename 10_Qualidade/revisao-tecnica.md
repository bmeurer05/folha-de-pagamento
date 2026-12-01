# Relatório de revisão técnica — Folha de Pagamento

| Achado | Tratamento | Lição para a próxima revisão |
| --- | --- | --- |
| O endereço do backend podia mudar durante a operação. | Resolução dinâmica no proxy e teste de recriação. | Incluir recriação isolada de serviços no teste do ambiente. |
| As validações de matrícula e nome precisavam cobrir operações de cadastro e alteração. | Regras na interface e na API, com CT033 e CT034. | Verificar também os valores persistidos após uma rejeição. |
| A documentação histórica contém matrículas anteriores à regra de seis dígitos. | Registrada a diferença entre rodada de referência e validação complementar. | Vincular relatório, massa de teste e versão do código na mesma execução. |
| Os testes de remuneração cobriam o cálculo, mas deixavam linhas da API e da inicialização sem executar. | Incluímos testes dos controladores, de credenciais e de persistência. | Medimos os unitários separadamente da suíte completa para conferir a meta de 80% de linhas. |
| A suíte de interface selecionava a primeira aba devolvida pelo Chromium. | O teste passou a aguardar a aba de teste. | Identificar a aba pelo tipo e pela URL antes de navegar. |
| O npm sinalizou a versão do Vite na instalação. | A versão foi atualizada e a auditoria reexecutada. | Anexar a auditoria de dependências à evidência do build. |
