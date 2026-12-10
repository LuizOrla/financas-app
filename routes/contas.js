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
// GET /api/contas/tipos → Lista tipos de contas
router.get("/tipos", (req, res) => {
    try {
        const rows = db.prepare(
            "SELECT id, nome FROM tipo_conta ORDER BY nome ASC, id ASC"
        ).all();
        res.json(rows);
    } catch (err) {
        console.error("Erro ao listar : ", err);
        res.status(500).json({ erro: "Erro ao buscar " })
    }
});

// GET /api/contas/cartoes → Lista cartões

// POST /api/contas → Cria nova conta
// POST /api/contas/tipos → Cria novo tipo de conta
// POST /api/contas/cartoes → Cria novo cartão

// PUT /api/contas → Altera conta
// PUT /api/contas/tipos → Altera tipo de conta
// PUT /api/contas/cartoes → Altera cartão

// DELETE /api/contas → Apaga conta
// DELETE /api/contas/tipos → Apaga tipo de conta
// DELETE /api/contas/cartoes → Apaga cartão

module.exports = router;
