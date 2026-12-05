const express = require('express');
const { asyncHandler } = require('../middlewares/errorHandler');
const { autenticar } = require('../middlewares/auth');
const { isAdmin } = require('../middlewares/isAdmin');
const adminController = require('../controllers/adminController');
const certificadoController = require('../controllers/certificadoController');
const atividadeController = require('../controllers/atividadeController');
const sugestaoController = require('../controllers/sugestaoController');

const router = express.Router();

router.use(autenticar, isAdmin);

// Rotas de Termos (Aprovações)
router.get('/termos', asyncHandler(adminController.listarTermos));
router.patch('/termos/:id', asyncHandler(adminController.avaliarTermo));
router.get('/termos/:id/download', asyncHandler(adminController.baixarTermo));

// Rotas de Voluntários (gerar termo no admin)
router.get('/voluntarios/:id/termo', asyncHandler(adminController.gerarTermoAdmin));

// Rotas de Certificados
router.post('/certificados/voluntarios/:id', asyncHandler(certificadoController.emitirCertificado));
router.get('/certificados/:id/download', asyncHandler(certificadoController.baixarCertificado));

// Rotas de Atividades
router.post('/atividades', asyncHandler(atividadeController.criarAtividade));
router.get('/atividades', asyncHandler(atividadeController.listarAtividades));

// Rotas de Sugestões
router.get('/sugestoes', asyncHandler(sugestaoController.listarSugestoes));
router.patch('/sugestoes/:id', asyncHandler(sugestaoController.avaliarSugestao));

module.exports = router;