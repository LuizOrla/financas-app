/****************************************************************************
server.js
by Luiz Orlando

Conecta o servidor às diferentes rotas e configurações, e inicializa o Express

Parte do projeto pessoal "Finanças App", para gerenciamento de finanças
Utiliza SQLite, Node.js para backend, e Javascript, HTML e CSS para frontend
*****************************************************************************/

// Path e Express
const path = require("path");
const express = require("express");

// Rotas das APIs
const usuariosRoutes = require("./routes/usuarios");
const categoriasRoutes = require("./routes/categorias");
const movimentacoesRoutes = require("./routes/movimentacoes");
const contasRoutes = require("./routes/contas");

// Inicializa o Express e define Porta
const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Configurações de rotas e endpoints
app.use("/api/usuarios", usuariosRoutes);
app.use("/api/categorias", categoriasRoutes);
app.use("/api/movimentacoes", movimentacoesRoutes);
app.use("/api/contas", contasRoutes);

// Rota de saúde para teste rápido (??????????)
app.use("/api/health", (req, res) => {
    res.json({status: "OK", message: "Servidor OK!"})
});

// Middleware de erro centralizado
app.use((err, req, res, next) => {
    console.error("Erro no servidor: ", err);
    res.status(500).json({erro: "Erro interno no servidor."});
});

// Inicializa o servidor HTTP na porta definida
app.listen((PORT, "0.0.0.0"), () => {
    console.log("Servidor rodando em http://0.0.0.0:{PORT}");
});

