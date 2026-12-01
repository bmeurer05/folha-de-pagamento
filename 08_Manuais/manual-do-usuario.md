# Manual do usuário — Folha de Pagamento

### Instalação e configuração

1. Inicie o Docker com Compose. No Windows, inicie o Docker Desktop.
2. Abra um terminal na pasta `05_Codigo_Fonte`.
3. Copie `.env.example` para `.env` com `Copy-Item .env.example .env` no PowerShell ou `cp .env.example .env` no Linux. Preencha `ADMIN_PASSWORD` e `DB_PASSWORD` com senhas próprias. O usuário padrão é `admin`.
4. Execute `docker compose up --build -d` e abra http://localhost:8081.
5. Entre com o usuário e a senha administrativa. Para encerrar, use `docker compose down`. O volume do MySQL preserva os registros.

### Operação

1. Selecione **Novo colaborador**. Informe matrícula de seis dígitos, nome, categoria e salário base.
2. Para comissionado, informe o total de vendas e a comissão. O percentual omitido usa 5%, e 0% pode ser informado explicitamente. Para produção, informe a quantidade inteira e o valor por unidade.
3. Salve e confira o registro na grade. Pesquise por nome ou matrícula, filtre por categoria e ordene por nome, matrícula ou salário final.
4. Selecione um colaborador para abrir **Detalhes**, editar os dados ou excluir. A exclusão exige confirmação e afeta as próximas folhas emitidas.
5. Use **Sair** ao terminar.

### Geração de relatórios

Selecione um colaborador e escolha a folha individual para consultar os valores dele. Na seção de folha, use a emissão consolidada para listar todos os colaboradores ou o resumo para consultar o total. Na visualização, clique em **Imprimir** e selecione uma impressora ou a opção de salvar em PDF do navegador. Confira o total e o destino antes de confirmar.
