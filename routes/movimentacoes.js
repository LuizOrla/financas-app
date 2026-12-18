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

// GET /api/movimentacoes/transferencias → Lista transferências (pode ser filtrado por mês e ano)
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

// GET /api/movimentacoes/ganhos → Lista todos os ganhos
router.get("/ganhos", (req, res) => {
    const {
        ano: anoRaw,
        mes: mesRaw,
        usuario_id: usuarioIdRaw,
        conta_id: contaIdRaw,
        categoria_id: categoriaIdRaw,
        subcategoria_id: subcategoriaIdRaw,
        salario: salarioRaw,
        pago: pagoRaw
    } = req.query;

    const where = [];
    const params = [];

    if (anoRaw !== undefined && String(anoRaw).trim() !== "") {
        const ano = Number(anoRaw);
        if (!Number.isInteger(ano) || ano < 1900 || ano > 2100) {
            return res.status(400).json({ erro: "Ano inválido." });
        }
        where.push(`strftime('%Y', g.data_ganho) = ?`);
        params.push(String(ano));
    }

    if (mesRaw !== undefined && String(mesRaw).trim() !== "") {
        const mes = Number(mesRaw);
        if (!Number.isInteger(mes) || mes < 1 || mes > 12) {
            return res.status(400).json({ erro: "Mês inválido." });
        }
        where.push(`strftime('%m', g.data_ganho) = ?`);
        params.push(String(mes).padStart(2, "0"));
    }

    const filtrosId = [
        {raw: usuarioIdRaw, coluna: "g.id_usuario", msg: "ID de usuário inválido."},
        {raw: contaIdRaw, coluna: "g.id_conta", msg: "ID de conta inválido."},
        {raw: categoriaIdRaw, coluna: "g.id_categoria_ganho", msg: "ID de categoria inválido."},
        {raw: subcategoriaIdRaw, coluna: "g.id_subcategoria_ganho", msg: "ID de subcategoria inválido."}
    ];

    for (const item of filtrosId) {
        if (item.raw !== undefined && String(item.raw).trim() !== "") {
            const id = idValido(item.raw);
            if (!id) {
                return res.status(400).json({ erro: item.msg });
            }
            where.push(`${item.coluna} = ?`);
            params.push(id);
        }
    }

    const filtrosFlag = [
        {raw: salarioRaw, coluna: "g.salario", nome: "salario"}, 
        {raw: pagoRaw, coluna: "g.pago", nome: "pago"}
    ];

    for (const flag of filtrosFlag) {
        if (flag.raw !== undefined && String(flag.raw).trim() !== "") {
            const val = String(flag.raw).trim().toLowerCase();
            if (val === "1" || val === "true") {
                where.push(`${flag.coluna} = 1`)
            } else if (val === "0" || val === "false") {
                where.push(`${flag.coluna} = 0`)
            } else {
                return res.status(400).json({
                    erro: `Parâmetro '${flag.nome}' inválido (use true/false ou 1/0).`
                });
            }
        }
    }

    const sqlWhere = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";

    try {
        const rows = db.prepare(`
            SELECT
                g.id,
                g.nome,
                g.data_ganho,
                g.valor_centavos,
                g.pago,
                g.salario,
                u.id AS usuario_id,
                u.nome AS usuario_nome,
                c.id AS conta_id,
                c.nome AS conta_nome,
                cg.id AS cat_ganho_id,
                cg.nome AS cat_ganho_nome,
                sg.id AS subcat_id_ganho,
                sg.nome AS subcat_nome_ganho
            FROM ganho g
            INNER JOIN usuario u ON u.id = g.id_usuario
            INNER JOIN conta c ON c.id = g.id_conta
            INNER JOIN categoria_ganho cg ON cg.id = g.id_categoria_ganho
            LEFT JOIN subcategoria_ganho sg ON sg.id = g.id_subcategoria_ganho
            ${sqlWhere}
            ORDER BY g.data_ganho DESC, g.id DESC
        `).all(...params);
        res.json(rows);
    } catch (err) {
        console.error("Erro ao listar ganhos", err);
        res.status(500).json({ erro: "Erro ao buscar ganhos." });
    }
});

// GET /api/movimentacoes/gastos → Lista todos os gastos
router.get("/gastos", (req, res) => {
    const {
        ano: anoRaw,
        mes: mesRaw,
        usuario_id: usuarioIdRaw,
        conta_id: contaIdRaw,
        categoria_id: categoriaIdRaw,
        subcategoria_id: subcategoriaIdRaw,
        cartao_credito_id: cartaoCreditoIdRaw,
        pago: pagoRaw,
        casal: casalRaw
    } = req.query;

    const where = [];
    const params = [];

    if (anoRaw !== undefined && String(anoRaw).trim() !== "") {
        const ano = Number(anoRaw);
        if (!Number.isInteger(ano) || ano < 1900 || ano > 2100) {
            return res.status(400).json({ erro: "Ano inválido." });
        }
        where.push(`strftime('%Y', g.data_gasto) = ?`);
        params.push(String(ano));
    }

    if (mesRaw !== undefined && String(mesRaw).trim() !== "") {
        const mes = Number(mesRaw);
        if (!Number.isInteger(mes) || mes < 1 || mes > 12) {
            return res.status(400).json({ erro: "Mês inválido." });
        }
        where.push(`strftime('%m', g.data_gasto) = ?`);
        params.push(String(mes).padStart(2, "0"));
    }

    const filtrosId = [
        {raw: usuarioIdRaw, coluna: "g.id_usuario", msg: "ID de usuário inválido."},
        {raw: contaIdRaw, coluna: "g.id_conta", msg: "ID de conta inválido."},
        {raw: categoriaIdRaw, coluna: "g.id_categoria_gasto", msg: "ID de categoria inválido."},
        {raw: subcategoriaIdRaw, coluna: "g.id_subcategoria_gasto", msg: "ID de subcategoria inválido."},
        {raw: cartaoCreditoIdRaw, coluna: "g.id_cartao_credito", msg: "ID de cartão de crédito inválido."}
    ]

    for (const item of filtrosId) {
        if (item.raw !== undefined && String(item.raw).trim() !== "") {
            const id = idValido(item.raw);
            if (!id) {
                return res.status(400).json({ erro: item.msg });
            }
            where.push(`${item.coluna} = ?`);
            params.push(id);
        }
    }
    
    const filtrosFlag = [
        {raw: pagoRaw, coluna: "g.pago", nome: "pago"},
        {raw: casalRaw, coluna: "g.casal", nome: "casal"}
    ]

    for (const flag of filtrosFlag) {
        if (flag.raw !== undefined && String(flag.raw).trim() !== "") {
            const val = String(flag.raw).trim().toLowerCase();
            if (val === "1" || val === "true") {
                where.push(`${flag.coluna} = 1`)
            } else if (val === "0" || val === "false") {
                where.push(`${flag.coluna} = 0`)
            } else {
                return res.status(400).json({
                    erro: `Parâmetro '${flag.nome}' inválido (use true/false ou 1/0).`
                });
            }
        }
    }

    const sqlWhere = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";

    try {
        const rows = db.prepare(`
            SELECT
                g.id,
                g.nome,
                g.data_gasto,
                g.valor_centavos,
                g.pago,
                g.casal,
                u.id AS usuario_id,
                u.nome AS usuario_nome,
                c.id AS conta_id,
                c.nome AS conta_nome,
                cg.id AS cat_gasto_id,
                cg.nome AS cat_gasto_nome,
                sg.id AS subcat_gasto_id,
                sg.nome AS subcat_gasto_nome,
                cc.id AS cartao_id,
                cc.nome AS cartao_nome
            FROM gasto g
            INNER JOIN usuario u ON u.id = g.id_usuario
            INNER JOIN conta c ON c.id = g.id_conta
            INNER JOIN categoria_gasto cg ON cg.id = g.id_categoria_gasto
            LEFT JOIN subcategoria_gasto sg ON sg.id = g.id_subcategoria_gasto
            LEFT JOIN cartao_credito cc ON cc.id = g.id_cartao_credito
            ${sqlWhere}
            ORDER BY g.data_gasto DESC, g.id ASC
        `).all(...params);
        res.json(rows);
    } catch (err) {
        console.error("Erro ao listar gastos", err);
        res.status(500).json({ erro: "Erro ao buscar gastos" });
    }
});

// POST /api/movimentacoes/transferencias → Cria nova transferência
// POST /api/movimentacoes/ganhos → Cria novo ganho
// POST /api/movimentacoes/gastos → Cria novo gasto

// PUT /api/movimentacoes/transferencias → Altera transferência
// PUT /api/movimentacoes/ganhos → Altera ganho
// PUT /api/movimentacoes/gastos → Altera gasto

// DELETE /api/movimentacoes/transferencias → Apaga transferência
// DELETE /api/movimentacoes/ganhos → Apaga ganho
// DELETE /api/movimentacoes/gastos → Apaga gasto

module.exports = router;
