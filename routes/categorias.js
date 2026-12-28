/****************************************************************************
categorias.js
by Luiz Orlando

Configuração de rotas e endpoints para categorias e subcategorias de ganhos,
gastos e subcategorias, e divisões de gastos

/api/categorias/ganhos
/api/categorias/gastos

/api/categorias/gastos/sub
/api/categorias/ganhos/sub

/api/categorias/divisoes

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

// GET /api/categorias/ganhos → Lista categorias de ganhos
router.get("/ganhos", (req, res) => {
    try {
        const rows = db.prepare(`
            SELECT id, nome, divisao_ganhos
            FROM categoria_ganho
            ORDER BY nome ASC`
        ).all();
        res.json(rows);
    } catch (err) {
        console.error("Erro ao listar categorias de ganhos: ", err);
        res.status(500).json({ erro: "Erro ao buscar categorias." });
    }
});

// GET /api/categorias/gastos → Lista categorias de gastos
router.get("/gastos", (req, res) => {
    try {
        const rows = db.prepare(`
            SELECT id, nome, divisao_gastos
            FROM categoria_gasto
            ORDER BY nome ASC`
        ).all();
        res.json(rows);
    } catch (err) {
        console.error("Erro ao listar categorias de gastos: ", err);
        res.status(500).json({ erro: "Erro ao buscar categorias." });
    }
});

// GET /api/categorias/ganhos/sub → Lista subcategorias de ganhos
router.get("/ganhos/sub", (req, res) => {
    try {
        const rows = db.prepare(`
            SELECT
                sg.id,
                sg.nome,
                cg.id AS id_cat_ganho,
                cg.nome AS nome_cat_ganho
            FROM subcategoria_ganho sg
            INNER JOIN categoria_ganho cg ON cg.id = sg.id_categoria_ganho
            ORDER BY sg.nome ASC, sg.id ASC
        `).all();
        res.json(rows);
    } catch (err) {
        console.error("Erro ao listar subcategoria de ganhos", err);
        res.status(500).json({ erro: "Erro ao buscar subcategoria." });
    }
});

// GET /api/categorias/gastos/sub → Lista subcategorias de gastos
router.get("/gastos/sub", (req, res) => {
    try {
        const rows = db.prepare(`
            SELECT

            FROM
            LEFT JOIN
            ORDER BY
        `).all();
        res.json(rows);
    } catch (err) {
        console.error("Erro ao listar subcategoria de gastos", err);
        res.status().json({ erro: "Erro ao buscar subcategoria." });
    }
});

// GET /api/categorias/divisoes → Lista divisões de gastos
router.get("/divisoes", (req, res) => {
    try {
        const rows = db.prepare(
            "SELECT id, nome, calculo FROM divisao_gastos ORDER BY nome ASC, id ASC"
        ).all();
        res.json(rows);
    } catch (err) {
        console.error("Erro ao listar usuários: ", err);
        res.status(500).json({ erro: "Erro ao buscar divisões."});
    }
});

// POST /api/categorias/ganhos → Cria nova categoria de ganhos
router.post("/ganhos", (req, res) => {
    const nome = String(req.body.nome || "").trim();
    const divisaoRaw = req.body.divisao_gastos ?? req.body.id_divisao_gastos;

    if (!nome) {
        return res.status(400).json({ erro: "O campo 'nome' é obrigatório." });
    }

    let divisaoGastos = null;
    const temDivisao =
        divisaoRaw !== undefined &&
        divisaoRaw !== null &&
        String(divisaoRaw).trim() !== "";

    if (temDivisao) {
        const valor = Number(divisaoRaw);
        if (!Number.isInteger(valor) || ![0, 1, 2].includes(valor)) {
            return res.status(400).json({
                erro: "Valor de divisão inválido (use 0, 1 ou 2)."
            });
        }
        divisaoGastos = valor;
    }

    try {
        const info = db.prepare(`
            INSERT INTO categoria_ganho (nome, divisao_gastos)
            VALUES (?, ?)
        `).run(nome, divisaoGastos);

        res.status(201).json({
            id: info.lastInsertRowid,
            nome,
            divisao_gastos: divisaoGastos
        });
    } catch (err) {
        if (err.code?.startsWith("SQLITE_CONSTRAINT")) {
            return res.status(409).json({ erro: "Conflito ao cadastrar categoria de ganhos." });
        }
        console.error("Erro ao criar categoria de ganhos:", err);
        res.status(500).json({ erro: "Erro ao cadastrar categoria de ganhos." });
    }
});
// POST /api/categorias/gastos → Cria nova categoria de gastos
// POST /api/categorias/ganhos/sub → Cria nova subcategoria de ganhos
// POST /api/categorias/gastos/sub → Cria nova subcategoria de gastos
// POST /api/categorias/divisoes → Cria nova divisão de gastos
router.post("/divisoes", (req, res) => {
    const nome = String(req.body.nome || "").trim();
    if (!nome) {
        return res.status(400).json({ erro: "O campo nome é obrigatório." });
    }
    try {
        const info = db.prepare(`
                INSERT INTO divisao_gastos (nome) VALUES (?)
            `).run(nome);
        res.status(201).json({
            id: info.lastInsertRowid,
            nome
        });
    } catch (err) {
        console.error("Erro ao criar divisão de gastos: ", err);
        res.status(500).json({ erro: "Erro ao cadastrar divisão de gastos." });
    }
});

// PUT /api/categorias/ganhos → Altera categoria de ganhos
// PUT /api/categorias/gastos → Altera categoria de gastos
// PUT /api/categorias/ganhos/sub → Altera subcategoria de ganhos
// PUT /api/categorias/gastos/sub → Altera subcategoria de gastos
// PUT /api/categorias/divisoes → Altera divisão de gastos

// DELETE /api/categorias/ganhos → Apaga categoria de ganhos
// DELETE /api/categorias/gastos → Apaga categoria de gastos
// DELETE /api/categorias/ganhos/sub → Apaga subcategoria de ganhos
// DELETE /api/categorias/gastos/sub → Apaga subcategoria de gastos
// DELETE /api/categorias/divisoes → Apaga divisão de gastos

module.exports = router;
