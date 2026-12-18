/****************************************************************************
contas.js
by Luiz Orlando

Configuração de rotas e endpoints para contas financeiras (tipos de conta, contas e cartões de crédito)

/api/contas
/api/contas/tipos
/api/contas/cartoes

Parte do projeto pessoal "Finanças App", para gerenciamento de finanças
Utiliza SQLite, Node.js para backend, e Javascript, HTML e CSS para frontend
*****************************************************************************/

// Inicializa Express e Banco de Dados
const express = require("express");
const db = require("../db");

// Cria instância do roteador Express
const router = express.Router();

// Função que verifica se id é válido
function idValido(value) {
    const num = Number(value);
    return Number.isInteger(num) && num > 0 ? num : null;
}

// GET /api/contas → Lista contas
router.get("/", (req, res) => {
    try {
        const rows = db.prepare(`
            SELECT 
                c.id,
                c.nome,
                c.banco,
                c.saldo_inicial_centavos,
                tc.id AS id_tipo_conta,
                tc.nome AS nome_tipo_conta,
                u.id AS id_usuario,
                u.nome AS nome_usuario
            FROM conta c
            INNER JOIN tipo_conta tc ON tc.id = c.id_tipo_conta
            INNER JOIN usuario u ON u.id = c.id_usuario
            ORDER BY c.nome ASC, c.id ASC
        `).all();
        res.json(rows);
    } catch (err) {
        console.error("Erro ao listar contas: ", err);
        res.status(500).json({ erro: "Erro ao buscar contas" });
    }
});

// GET /api/contas/tipos → Lista tipos de contas
router.get("/tipos", (req, res) => {
    try {
        const rows = db.prepare(
            "SELECT id, nome FROM tipo_conta ORDER BY nome ASC, id ASC"
        ).all();
        res.json(rows);
    } catch (err) {
        console.error("Erro ao listar tipos de conta: ", err);
        res.status(500).json({ erro: "Erro ao buscar tipos de conta" })
    }
});

// GET /api/contas/cartoes → Lista cartões
router.get("/cartoes", (req, res) => {
    try {
        const rows = db.prepare(`
            SELECT
                cc.id,
                cc.nome,
                cc.credito_centavos,
                cc.fechamento_dia,
                cc.vencimento_dia,
                u.id AS id_usuario,
                u.nome AS nome_usuario,
                c.id AS id_conta,
                c.nome AS nome_conta
            FROM cartao_credito cc
            INNER JOIN usuario u ON u.id = cc.id_usuario
            INNER JOIN conta c ON c.id = cc.id_conta
            ORDER BY cc.nome ASC, cc.id ASC
        `).all();
        res.json(rows);
    } catch (err) {
        console.error("Erro ao buscar cartões", err);
        res.status(500).json({ erro: "Erro ao buscar cartões" });
    }
});

// POST /api/contas → Cria nova conta
// POST /api/contas/tipos → Cria novo tipo de conta
router.post("/tipos", (req, res) => {
    const nome = String(req.body.nome || "").trim();
    if (!nome) {
        return res.status(400).json({ erro: "O campo 'nome' é obrigatório." });
    }
    try {
        const info = db.prepare(`
                INSERT INTO tipo_conta (nome) VALUES (?)
            `).run(nome);
        res.status(201).json({
            id: info.lastInsertRowid,
            nome
        });
    } catch (err) {
        console.error("Erro ao criar tipo de conta: ", err);
        res.status(500).json({ erro: "Erro ao cadastrar tipo de conta."});
    }
});

// POST /api/contas/cartoes → Cria novo cartão

// PUT /api/contas → Altera conta
// PUT /api/contas/tipos → Altera tipo de conta
// PUT /api/contas/cartoes → Altera cartão

// DELETE /api/contas → Apaga conta
// DELETE /api/contas/tipos → Apaga tipo de conta
// DELETE /api/contas/cartoes → Apaga cartão

module.exports = router;

