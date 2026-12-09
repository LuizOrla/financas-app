/****************************************************************************
usuarios.js
by Luiz Orlando

Configuração de endpoints e rotas de usuários para servidor Express

/api/usuarios

Parte do projeto pessoal "Finanças App", para gerenciamento de finanças
Utiliza SQLite, Node.js para backend, e Javascript, HTML e CSS para frontend
*****************************************************************************/

// Inicializa Express e Base de dados
const express = require("express");
const db = require("../db");

// Cria instância do roteador Express
const router = express.Router();

// Função que verifica se número de ID é válido
function idValido(value) {
    const num = Number(value);
    return Number.isInteger(num) && num > 0 ? num : null;
}

// GET /api/usuarios - Lista todos os usuários
router.get("/", (req, res) => {
    try {
        const rows = db
            .prepare("SELECT id, nome FROM usuario ORDER BY nome ASC, id ASC")
            .all();
        res.json(rows);
    } catch (err) {
        console.error("Erro ao listar usuários: ", err);
        res.status(500).json({ erro: "Erro ao buscar usuários."});
    }
});

// POST /api/usuarios - Cria um novo usuário
router.post("/", (req, res) => {
    const nome = String(req.body.nome || "").trim();
    if (!nome) {
        return res.status(400).json({ erro: "O campo 'nome' é obrigatório."});
    }
    try{
        const info = db
            .prepare("INSERT INTO usuario (nome) VALUES (?)")
            .run(nome);
        res.status(201).json({
            id: info.lastInsertRowid,
            nome
        });
    } catch (err) {
        console.error("Erro ao criar usuário: ", err);
        res.status(500).json({ erro: "Erro ao cadastrar usuário."});
    }
});

// PUT /api/usuarios - Atualiza um usuário existente
router.put("/:id", (req, res) => {
    const id = idValido(req.params.id);
    if (!id) {
        return res.status(400).json({ erro: "ID de usuário inválido."});
    }
    
    const nome = String(req.body.nome || "").trim();
    if (!nome) {
        return res.status(400).json({ erro: "O campo 'nome' é obrigatório."});
    }

    try{
        const info = db
            .prepare("UPDATE usuario SET nome = ? WHERE id = ?")
            .run(nome, id);
        if (info.changes === 0) {
            return res.status(404).json({ erro: "Usuário não encontrado." });
        }
        res.json({ id, nome });
    } catch (err) {
        console.error("Erro ao atualizar usuário: ", err);
        res.status(500).json({ erro: "Erro ao atualizar usuário." });
    }
});

// DELETE /api/usuarios - Apaga um usuário existente
router.delete("/:id", (req, res) => {
    const id = idValido(req.params.id)
    if (!id) {
        return res.status(400).json({ erro: "ID de usuário inválido." });
    }

    try {
        const info = db.prepare("DELETE FROM usuario WHERE id = ?").run(id);
        if (info.changes === 0) {
            return res.status(404).json({ erro: "Usuário não encontrado."});
        }
        res.json({ ok: true, id });
    } catch (err) {
        if (String(err.message || "").includes("FOREIGN KEY constraint failed")) {
            return res.status(409).json({
                erro: "Não é possível excluir usuário pois existem contas ou lançamentos ligados a ele."
            });
        }
        console.error("Erro ao excluir usuário: ", err);
        res.status(500).json({ erro: "Erro ao excluir usuário." });
    }
});

module.exports = router;
