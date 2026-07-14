require('dotenv').config(); // 👈 Carrega as variáveis do arquivo .env
const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();

app.use(cors());
app.use(express.json());

// ===========================
// CONEXÃO COM O POSTGRESQL (Via .env)
// ===========================
const pool = new Pool({
    user: process.env.DB_USER || "postgres",
    host: process.env.DB_HOST || "127.0.0.1",
    database: process.env.DB_DATABASE || "farmacia",
    password: process.env.DB_PASSWORD || "senai",
    port: parseInt(process.env.DB_PORT || "5432"),
});

pool.connect()
    .then(() => console.log("🚀 Banco conectado com sucesso via variáveis de ambiente!"))
    .catch((err) => console.log("❌ Erro ao conectar no banco:", err.message));

// ===========================
// ROTA INICIAL
// ===========================
app.get("/", (req, res) => {
    res.json({ mensagem: "API Farmácia funcionando!" });
});

// ===========================
// PRODUTOS (MEDICAMENTOS)
// ===========================

// Listar produtos
app.get("/medicamentos", async (req, res) => {
    try {
        const resultado = await pool.query("SELECT * FROM produtos ORDER BY id");
        res.json(resultado.rows);
    } catch (erro) {
        res.status(500).json({ erro: erro.message });
    }
});

// Buscar produto por ID
app.get("/medicamentos/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const resultado = await pool.query("SELECT * FROM produtos WHERE id = $1", [id]);

        if (resultado.rows.length === 0) {
            return res.status(404).json({ mensagem: "Medicamento não encontrado." });
        }
        res.json(resultado.rows[0]);
    } catch (erro) {
        res.status(500).json({ erro: erro.message });
    }
});

// Cadastrar produto
app.post("/medicamentos", async (req, res) => {
    try {
        const { nome, preco, estoque, controlado } = req.body;
        const resultado = await pool.query(
            `INSERT INTO produtos (nome, preco, estoque, controlado) 
             VALUES ($1, $2, $3, $4) 
             RETURNING *`,
            [nome, preco, estoque, controlado]
        );
        res.status(201).json(resultado.rows[0]);
    } catch (erro) {
        res.status(500).json({ erro: erro.message });
    }
});

// Atualizar produto
app.put("/medicamentos/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { nome, preco, estoque, controlado } = req.body;

        const resultado = await pool.query(
            `UPDATE produtos 
             SET nome = $1, preco = $2, estoque = $3, controlado = $4 
             WHERE id = $5 
             RETURNING *`,
            [nome, preco, estoque, controlado, id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({ mensagem: "Medicamento não encontrado." });
        }
        res.json(resultado.rows[0]);
    } catch (erro) {
        res.status(500).json({ erro: erro.message });
    }
});

// Excluir produto
app.delete("/medicamentos/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const resultado = await pool.query("DELETE FROM produtos WHERE id = $1 RETURNING *", [id]);

        if (resultado.rows.length === 0) {
            return res.status(404).json({ mensagem: "Medicamento não encontrado." });
        }
        res.json({ mensagem: "Medicamento removido com sucesso." });
    } catch (erro) {
        res.status(500).json({ erro: erro.message });
    }
});

// ===========================
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});