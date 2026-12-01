# Executar o sistema Folha de Pagamento

A distribuição completa usa Docker Compose e inclui MySQL, backend e frontend. Abra um terminal na pasta [05_Codigo_Fonte](../05_Codigo_Fonte), copie `.env.example` para `.env` e configure `ADMIN_PASSWORD` e `DB_PASSWORD`.

```sh
docker compose up --build -d
docker compose ps
```

Acesse http://localhost:8081 e entre com o usuário `admin` ou o valor configurado em `ADMIN_USER`. Para encerrar, use `docker compose down` na mesma pasta. O volume preserva os cadastros.

Consulte o [manual do usuário](../08_Manuais/manual-do-usuario.md) para acessar e gerar folhas.

## Artefatos compilados

`folha-pagamento-1.0.0.jar` é o backend para Java 17 ou superior. Sua execução com `java -jar folha-pagamento-1.0.0.jar` exige um MySQL configurado e as variáveis descritas no [README do código-fonte](../05_Codigo_Fonte/README.md).

`frontend-dist/` contém o frontend compilado. Sirva esse diretório por HTTP com um proxy para o backend em `/api`. A configuração de referência é [nginx.conf](../05_Codigo_Fonte/frontend/nginx.conf).
