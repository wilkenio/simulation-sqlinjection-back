require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
});

// Apenas testando a conexão ao iniciar
pool.connect((err, client, release) => {
    if (err) {
        return console.error('Erro ao conectar ao banco de dados:', err.stack);
    }
    console.log('Banco de dados conectado com sucesso!');
    release();
});

// Função utilitária para executar queries e logar no console (fins didáticos)
const executeQuery = async (queryText, params = []) => {
    // Log didático
    console.log('\n--- 🔍 EXECUTANDO QUERY ---');
    console.log('Query:', queryText);
    if (params.length > 0) console.log('Parâmetros:', params);
    console.log('---------------------------\n');

    try {
        const result = params.length > 0 ? await pool.query(queryText, params) : await pool.query(queryText);
        return result;
    } catch (error) {
        console.error('Erro na Query:', error.message);
        throw error;
    }
};

module.exports = {
    query: executeQuery,
    pool
};
