# Relatório de revisão técnica — Folha de Pagamento

| Achado | Tratamento | Lição para a próxima revisão |
| --- | --- | --- |
| O endereço do backend podia mudar durante a operação. | Resolução dinâmica no proxy e teste de recriação. | Incluir recriação isolada de serviços no teste do ambiente. |
| As validações de matrícula e nome precisavam cobrir operações de cadastro e alteração. | Regras na interface e na API, com CT033 e CT034. | Verificar também os valores persistidos após uma rejeição. |
| A documentação histórica contém matrículas anteriores à regra de seis dígitos. | Registrada a diferença entre rodada de referência e validação complementar. | Vincular relatório, massa de teste e versão do código na mesma execução. |
| A cobertura precisava ser medida. | JaCoCo integrado ao Maven e relatório arquivado. | Acompanhar linhas e ramos a cada revisão. |
| A entrega ainda carece de aceite formal. | O [termo de homologação](../09_Homologacao/termo-de-homologacao.md) está disponível para assinatura. | Registrar a decisão e colher as assinaturas. |
| A suíte de interface selecionava a primeira aba devolvida pelo Chromium. | O teste passou a aguardar a aba de teste. | Identificar a aba pelo tipo e pela URL antes de navegar. |
| O npm sinalizou a versão do Vite na instalação. | A versão foi atualizada e a auditoria reexecutada. | Anexar a auditoria de dependências à evidência do build. |
