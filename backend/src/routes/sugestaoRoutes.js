const express = require('express');
const { asyncHandler } = require('../middlewares/errorHandler');
const sugestaoController = require('../controllers/sugestaoController');

const router = express.Router();

// ROTA PÚBLICA (sem autenticação)
router.post('/', asyncHandler(sugestaoController.criarSugestao));

module.exports = router;