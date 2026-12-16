/****************************************************************************
schema.sql
by Luiz Orlando

Define, documenta e reproduz estrutura de banco de dados SQLite em formato SQL

Parte do projeto pessoal "Finanças App", para gerenciamento de finanças
Utiliza SQLite, Node.js para backend, e Javascript, HTML e CSS para frontend
*****************************************************************************/
PRAGMA foreign_keys = ON;

/* =============== Tabelas Iniciais (sem pai) =============== */
CREATE TABLE IF NOT EXISTS usuario (
    id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS tipo_conta (
    id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS divisao_gastos (
    id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    calculo TEXT NOT NULL);

/* =============== Tabelas com 1 Pai =============== */
CREATE TABLE IF NOT EXISTS categoria_ganho (
    id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    id_divisao_gastos INTEGER NOT NULL,
    
    CONSTRAINT fk_divisao_gastos_categoria_ganho
    FOREIGN KEY (id_divisao_gastos)
    REFERENCES divisao_gastos(id));
CREATE TABLE IF NOT EXISTS categoria_gasto (
    id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    id_divisao_gastos INTEGER NOT NULL,
    
    CONSTRAINT fk_divisao_gastos_categoria_gasto
    FOREIGN KEY (id_divisao_gastos)
    REFERENCES divisao_gastos(id));

CREATE TABLE IF NOT EXISTS subcategoria_ganho (
    id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    id_categoria_ganho INTEGER NOT NULL,

    CONSTRAINT fk_subcategoria_ganho_categoria_ganho
    FOREIGN KEY (id_categoria_ganho)
    REFERENCES categoria_ganho(id));
CREATE TABLE IF NOT EXISTS subcategoria_gasto (
    id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    id_categoria_gasto INTEGER NOT NULL,

    CONSTRAINT fk_subcategoria_gasto_categoria_gasto
    FOREIGN KEY (id_categoria_gasto)
    REFERENCES categoria_gasto(id));

/* =============== Tabelas com 2 ou mais Pais =============== */
CREATE TABLE IF NOT EXISTS conta (
    id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    banco TEXT NOT NULL,
    saldo_inicial_centavos INTEGER NOT NULL DEFAULT 0,

    id_tipo_conta INTEGER NOT NULL,
    id_usuario INTEGER NOT NULL,

    CONSTRAINT fk_conta_tipo_conta
    FOREIGN KEY (id_tipo_conta)
    REFERENCES tipo_conta(id),

    CONSTRAINT fk_conta_usuario
    FOREIGN KEY (id_usuario)
    REFERENCES usuario(id));
CREATE TABLE IF NOT EXISTS cartao_credito (
    id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    credito_centavos INTEGER NOT NULL DEFAULT 0,
    fechamento_dia INTEGER NOT NULL,
    vencimento_dia INTEGER NOT NULL,

    id_usuario INTEGER NOT NULL,
    id_conta INTEGER NOT NULL,

    CONSTRAINT fk_cartao_credito_usuario
    FOREIGN KEY (id_usuario)
    REFERENCES usuario(id),

    CONSTRAINT fk_cartao_credito_conta
    FOREIGN KEY (id_conta)
    REFERENCES conta(id));

CREATE TABLE IF NOT EXISTS transferencia (
    id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    data_transf TEXT NOT NULL,
    valor_centavos INT NOT NULL DEFAULT 0,

    id_usuario INTEGER NOT NULL,
    id_conta1 INTEGER NOT NULL,
    id_conta2 INTEGER NOT NULL,

    CONSTRAINT fk_transferencia_usuario
    FOREIGN KEY (id_usuario)
    REFERENCES usuario(id),

    CONSTRAINT fk_transferencia_conta1
    FOREIGN KEY (id_conta1)
    REFERENCES conta(id),

    CONSTRAINT fk_transferencia_conta2
    FOREIGN KEY (id_conta2)
    REFERENCES conta(id));
CREATE TABLE IF NOT EXISTS ganho (
    id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    nome TEXT,
    data_ganho TEXT NOT NULL,
    valor_centavos INT NOT NULL DEFAULT 0,
    pago INT NOT NULL DEFAULT 0,
    salario INT NOT NULL DEFAULT 0,

    id_usuario INTEGER NOT NULL,
    id_conta INTEGER NOT NULL,
    id_categoria_ganho INTEGER NOT NULL,
    id_subcategoria_ganho INTEGER,

    CONSTRAINT fk_ganho_usuario
    FOREIGN KEY (id_usuario)
    REFERENCES usuario(id),

    CONSTRAINT fk_ganho_conta
    FOREIGN KEY (id_conta)
    REFERENCES conta(id),

    CONSTRAINT fk_ganho_categoria_ganho
    FOREIGN KEY (id_categoria_ganho)
    REFERENCES categoria_ganho(id),

    CONSTRAINT fk_ganho_subcategoria_ganho
    FOREIGN KEY (id_subcategoria_ganho)
    REFERENCES subcategoria_ganho(id));
CREATE TABLE IF NOT EXISTS gasto (
    id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    nome TEXT,
    data_gasto TEXT NOT NULL,
    valor_centavos INT NOT NULL DEFAULT 0,
    pago INT NOT NULL DEFAULT 0,
    casal INT NOT NULL DEFAULT 0,

    id_usuario INTEGER NOT NULL,
    id_conta INTEGER NOT NULL,
    id_categoria_gasto INTEGER NOT NULL,
    id_subcategoria_gasto INTEGER,
    id_cartao_credito INTEGER,

    CONSTRAINT fk_gasto_usuario
    FOREIGN KEY (id_usuario)
    REFERENCES usuario(id),

    CONSTRAINT fk_gasto_conta
    FOREIGN KEY (id_conta)
    REFERENCES conta(id),

    CONSTRAINT fk_gasto_categoria_gasto
    FOREIGN KEY (id_categoria_gasto)
    REFERENCES categoria_gasto(id),

    CONSTRAINT fk_gasto_subcategoria_gasto
    FOREIGN KEY (id_subcategoria_gasto)
    REFERENCES subcategoria_gasto(id),

    CONSTRAINT fk_gasto_cartao_credito
    FOREIGN KEY (id_cartao_credito)
    REFERENCES cartao_credito(id));
