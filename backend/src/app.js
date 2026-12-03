const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const usuarioRoutes = require('./routes/usuarioRoutes');
const voluntarioRoutes = require('./routes/voluntarioRoutes');
const assistidoRoutes = require('./routes/assistidoRoutes');
const { errorHandler } = require('./middlewares/errorHandler');

const app = express();

// Confia no proxy (necessário para req.ip correto atrás de proxy/nginx)
app.set('trust proxy', true);

// CORS restrito à origem do front
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));

app.use(express.json({ limit: '1mb' }));

// Rota de healthcheck (útil pra monitoramento)
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// Rotas
app.use('/', authRoutes);          // /login, /trocar-senha
app.use('/usuarios', usuarioRoutes);
app.use('/voluntarios', voluntarioRoutes);
app.use('/assistidos', assistidoRoutes);

// 404 pra rotas não mapeadas
app.use((req, res) => res.status(404).json({ erro: 'Rota não encontrada.' }));

// Handler central de erros (SEMPRE por último)
app.use(errorHandler);

module.exports = app;