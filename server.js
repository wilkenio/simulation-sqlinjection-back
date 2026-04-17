const express = require('express');
const cors = require('cors');
require('dotenv').config();
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

// ==========================================
// 🚨 ROTAS VULNERÁVEIS (SQL INJECTION) 🚨
// ==========================================

// 1. POST /login - VULNERÁVEL
app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    
    // VULNERÁVEL: Concatenação direta de strings enviadas pelo usuário
    const query = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;
    
    try {
        const result = await db.query(query);
        if (result.rows.length > 0) {
            res.json({ message: 'Login realizado com sucesso!', user: result.rows[0] });
        } else {
            res.status(401).json({ message: 'Usuário ou senha inválidos.' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Erro no banco de dados', details: error.message });
    }
});

// 2. GET /users - VULNERÁVEL
app.get('/users', async (req, res) => {
    const { username } = req.query;
    let query = 'SELECT id, username, role FROM users';
    
    if (username) {
        // VULNERÁVEL: Usando concatenação
        query += ` WHERE username = '${username}'`;
    }
    
    try {
        const result = await db.query(query);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Erro no banco de dados', details: error.message });
    }
});

// 3. GET /products - VULNERÁVEL
app.get('/products', async (req, res) => {
    const { name } = req.query;
    let query = 'SELECT * FROM products';
    
    if (name) {
        // VULNERÁVEL: Concatenação usando LIKE (pode inserir ANDs/ORs ou UNION)
        query += ` WHERE name LIKE '%${name}%'`;
    }
    
    try {
        const result = await db.query(query);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Erro no banco de dados', details: error.message });
    }
});

// 4. DELETE /users - VULNERÁVEL
app.delete('/users', async (req, res) => {
    const { id } = req.query;
    
    if (!id) {
        return res.status(400).json({ error: 'ID é obrigatório' });
    }
    
    // VULNERÁVEL: String concatenada, permitindo bypass (ex: id=1 OR 1=1)
    const query = `DELETE FROM users WHERE id = ${id} RETURNING *`;
    
    try {
        const result = await db.query(query);
        res.json({ message: 'Exclusão executada', deletados: result.rowCount, registros: result.rows });
    } catch (error) {
        res.status(500).json({ error: 'Erro no banco de dados', details: error.message });
    }
});

// ==========================================
// 🔐 ROTAS SEGURAS (PREPARED STATEMENTS) 🔐
// ==========================================

// POST /login-safe - SEGURO
app.post('/login-safe', async (req, res) => {
    const { username, password } = req.body;
    
    // SEGURO: Usando prepared statements ($1, $2). As aspas não quebram a query.
    const query = 'SELECT * FROM users WHERE username = $1 AND password = $2';
    const params = [username, password];
    
    try {
        const result = await db.query(query, params);
        if (result.rows.length > 0) {
            res.json({ message: 'Login realizado com sucesso!', user: result.rows[0] });
        } else {
            res.status(401).json({ message: 'Usuário ou senha inválidos.' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Erro no banco de dados', details: error.message });
    }
});

// GET /users-safe - SEGURO
app.get('/users-safe', async (req, res) => {
    const { username } = req.query;
    
    // SEGURO: Consulta baseada em array de parâmetros
    let query = 'SELECT id, username, role FROM users';
    let params = [];
    
    if (username) {
        query += ' WHERE username = $1';
        params.push(username);
    }
    
    try {
        const result = await db.query(query, params);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Erro no banco de dados', details: error.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`\n🚀 Servidor de demonstração de SQLi rodando na porta ${PORT}`);
    console.log('⚠️ AVISO: APLICAÇÃO INTENCIONALMENTE VULNERÁVEL ⚠️');
});
