/****************************************************************************
movimentacoes.js
by Luiz Orlando

Configuração de rotas e endpoins para movimentações financeiras (transferências, ganhos e gastos)

/api/movimentacoes/transferencias
/api/movimentacoes/ganhos
/api/movimentacoes/gastos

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

// GET /api/transferencias → Lista transferências (pode ser filtrado por mês e ano)
router.get("/transferencias", (req, res) => {
    const mesRaw = req.query.mes;
    const anoRaw = req.query.ano;

    const where = [];
    const params = [];

    if (anoRaw !== undefined && String(anoRaw).trim() !== "") {
        const ano = Number(anoRaw);
        if (!Number.isInteger(ano) || ano < 1900 || ano > 2100) {
            return res.status(400).json({ erro: "Ano inválido" })
        }
        where.push("strftime('%Y', t.data_transf) = ?");
        params.push(String(ano));
    }

    if (mesRaw !== undefined && String(mesRaw).trim() !== "") {
        const mes = Number(mesRaw);
        if (!Number.isInteger(mes) || mes < 1 || mes > 12) {
            return res.status(400).json({ erro: "Mês inválido (use 1 a 12)" });
        }
        where.push("strftime('%m', t.data_transf) = ?");
        params.push(String(mes).padStart(2, "0"));
    }

    const sqlWhere = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";

    try {
        const rows = db.prepare(`
            SELECT
                t.id,
                t.nome,
                t.data_transf,
                t.valor_centavos,
                u.id AS usuario_id,
                u.nome AS usuario_nome,
                c1.id AS conta1_id,
                c1.nome AS conta1_nome,
                c2.id AS conta2_id,
                c2.nome AS conta2_nome
            FROM transferencia t
            INNER JOIN usuario u ON u.id = t.id_usuario
            INNER JOIN conta c1 ON c1.id = t.id_conta1
            INNER JOIN conta c2 ON c2.id = t.id_conta2
            ${sqlWhere}
            ORDER BY t.data_transf ASC, t.id ASC
        `).all(...params);
        res.json(rows);
    } catch (err) {
        console.error("Erro ao listar transferências", err);
        res.status(500).json({ erro: "Erro ao buscar transferências" });
    }
});

// GET /api/ganhos → Lista todos os ganhos
// GET /api/gastos → Lista todos os gastos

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

/************** MODELO GET *******************

router.get("/", (req, res) => {
    try {
        const rows = db.prepare(`
            SELECT
            FROM
            INNER JOIN
            INNER JOIN
            INNER JOIN
            INNER JOIN
            ORDER BY
        `).all();
        res.json(rows);
    } catch (err) {
        console.error("", err);
        res.status(500).json({ erro: "" });
    }
});

**********************************************/
