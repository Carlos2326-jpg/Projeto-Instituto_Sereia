const mysql = require('mysql2');
require('dotenv').config();

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT) || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Testa conexão na inicialização
pool.getConnection((erro, conexao) => {
    if (erro) {
        console.error('❌ Erro ao conectar no banco:', erro.message);
        return;
    }
    console.log(`✅ Conectado ao banco ${process.env.DB_NAME}!`);
    conexao.release();
});

// Exporta a versão com Promises para usar com async/await
module.exports = pool.promise();