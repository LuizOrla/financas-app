/****************************************************************************
movimentacoes.js
by Luiz Orlando

Configuração de rotas e endpoins para movimentações financeiras (transferências, ganhos e gastos)

/api/transferencias
/api/ganhos
/api/gastos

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

// GET /api/transferencias → Lista transferências
router.get("/transferencias", (req, res) => {
    try {
        const rows = db.prepare(
            ).all();
        res.json(rows);
    } catch (err) {
        console.error("Erro ao listar : ", err);
        res.status(500).json({ erro: "Erro ao buscar " })
    }
});

// GET /api/ganhos → Lista ganhos
// GET /api/gastos → Lista gastos

// POST /api/transferencias → Cria nova transferência
// POST /api/ganhos → Cria novo ganho
// POST /api/gastos → Cria novo gasto

// PUT /api/transferencias → Altera transferência
// PUT /api/ganhos → Altera ganho
// PUT /api/gastos → Altera gasto

// DELETE /api/transferencias → Apaga transferência
// DELETE /api/ganhos → Apaga ganho
// DELETE /api/gastos → Apaga gasto

module.exports = router;
