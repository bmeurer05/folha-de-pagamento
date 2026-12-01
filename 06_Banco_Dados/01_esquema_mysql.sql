-- Esquema de referência para instalação manual em uma instância MySQL 8.4 vazia.
-- O Compose usa MYSQL_DATABASE e o Hibernate provisiona o esquema automaticamente.
CREATE DATABASE IF NOT EXISTS folha CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE folha;

CREATE TABLE IF NOT EXISTS colaborador (
    id BIGINT NOT NULL AUTO_INCREMENT,
    matricula VARCHAR(40) NOT NULL,
    nome VARCHAR(160) NOT NULL,
    tipo ENUM('COMISSIONADO', 'PADRAO', 'PRODUCAO') NOT NULL,
    salario_base DECIMAL(17, 2) NOT NULL,
    vendas DECIMAL(17, 2),
    comissao DECIMAL(5, 2),
    quantidade INT,
    valor_unidade DECIMAL(17, 2),
    PRIMARY KEY (id),
    CONSTRAINT uk_colaborador_matricula UNIQUE (matricula)
) ENGINE=InnoDB;
