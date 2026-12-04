const express = require('express');
const { asyncHandler } = require('../middlewares/errorHandler');
const { autenticar } = require('../middlewares/auth');
const { isAdmin } = require('../middlewares/isAdmin');
const adminController = require('../controllers/adminController');
const atividadeController = require('../controllers/atividadeController');
const certificadoController = require('../controllers/certificadoController');

const router = express.Router();
router.use(autenticar, isAdmin);

// Rotas de termos
router.get('/termos', asyncHandler(adminController.listarTermos));
router.patch('/termos/:id', asyncHandler(adminController.avaliarTermo));
router.get('/termos/:id/download', asyncHandler(adminController.baixarTermo));

// Rotas de certificados
router.post('/certificados/voluntarios/:id', asyncHandler(certificadoController.emitirCertificado));
router.get('/certificados/:id/download', asyncHandler(certificadoController.baixarCertificado));

router.post('/atividades', asyncHandler(atividadeController.criarAtividade));
router.get('/atividades', asyncHandler(atividadeController.listarAtividades));

module.exports = router;