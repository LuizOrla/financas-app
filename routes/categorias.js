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
// GET /api/categorias/gastos → Lista categorias de gastos
// GET /api/categorias/ganhos/sub → Lista subcategorias de ganhos
// GET /api/categorias/gastos/sub → Lista subcategorias de gastos
// GET /api/categorias/divisoes → Lista divisões de gastos
router.get("/divisoes", (req, res) => {
    try {
        const rows = db.prepare(
            "SELECT id, nome, calculo FROM divisao_gastos ORDER BY nome ASC, id ASC"
        ).all();
        res.json(rows);
    } catch (err) {
        console.error("Erro ao listar usuários: ", err);
        res.status(500);json({ erro: "Erro ao buscar divisões."});
    }
});

// POST /api/categorias/ganhos → Cria nova categoria de ganhos
// POST /api/categorias/gastos → Cria nova categoria de gastos
// POST /api/categorias/ganhos/sub → Cria nova subcategoria de ganhos
// POST /api/categorias/gastos/sub → Cria nova subcategoria de gastos
// POST /api/categorias/divisoes → Cria nova divisão de gastos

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
