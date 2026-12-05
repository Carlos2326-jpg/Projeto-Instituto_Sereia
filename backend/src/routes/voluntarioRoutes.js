const express = require('express');
const { asyncHandler } = require('../middlewares/errorHandler');
const { autenticar } = require('../middlewares/auth');
const voluntarioController = require('../controllers/voluntarioController');
const atividadeController = require('../controllers/atividadeController');
const certificadoController = require('../controllers/certificadoController');

const router = express.Router();
router.use(autenticar);

// Rotas do Voluntário (Meu Painel)
router.get('/minhas-atividades', asyncHandler(atividadeController.minhasAtividades));
router.get('/meus-certificados', asyncHandler(certificadoController.meusCertificados));
router.get('/meus-certificados/:id/download', asyncHandler(certificadoController.baixarCertificado));
router.post('/emitir-certificado/:atividadeId', asyncHandler(certificadoController.emitirPorAtividade));

// Rotas de Admin (CRUD de Voluntários)
router.get('/', asyncHandler(voluntarioController.listar));
router.get('/:id', asyncHandler(voluntarioController.buscar)); // <--- ESSA LINHA
router.post('/', asyncHandler(voluntarioController.criar));
router.put('/:id', asyncHandler(voluntarioController.atualizar));
router.patch('/:id/status', asyncHandler(voluntarioController.alterarStatus));
router.delete('/:id', asyncHandler(voluntarioController.excluir));

module.exports = router;