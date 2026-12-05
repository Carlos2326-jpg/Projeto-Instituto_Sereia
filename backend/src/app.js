const express = require('express');
const cors = require('cors');
const path = require('path'); 
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const usuarioRoutes = require('./routes/usuarioRoutes');
const adminRoutes = require('./routes/adminRoutes');
const voluntarioRoutes = require('./routes/voluntarioRoutes');
const assistidoRoutes = require('./routes/assistidoRoutes');
const registroRoutes = require('./routes/registroRoutes'); 
const sugestaoRoutes = require('./routes/sugestaoRoutes');
const { errorHandler } = require('./middlewares/errorHandler');

const app = express();

app.set('trust proxy', true);

app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true
}));

app.use(express.json({ limit: '1mb' }));

// Permite acessar a pasta uploads
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads'))); 

app.get('/health', (req, res) => res.json({ status: 'ok' }));

// Rotas
app.use('/', authRoutes);
app.use('/admin', adminRoutes);
app.use('/registro', registroRoutes);
app.use('/usuarios', usuarioRoutes);
app.use('/voluntarios', voluntarioRoutes);
app.use('/assistidos', assistidoRoutes);
app.use('/sugestoes', sugestaoRoutes); 

app.use((req, res) => res.status(404).json({ erro: 'Rota não encontrada.' }));

app.use(errorHandler);

module.exports = app;