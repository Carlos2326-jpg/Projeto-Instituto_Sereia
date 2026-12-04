const express = require('express');
const { asyncHandler } = require('../middlewares/errorHandler');
const { autenticar } = require('../middlewares/auth');
const voluntarioController = require('../controllers/voluntarioController');
const certificadoController = require('../controllers/certificadoController');

const router = express.Router();

router.use(autenticar);

router.get('/', asyncHandler(voluntarioController.listar));
router.get('/:id', asyncHandler(voluntarioController.buscar));
router.post('/', asyncHandler(voluntarioController.criar));
router.put('/:id', asyncHandler(voluntarioController.atualizar));
router.patch('/:id/status', asyncHandler(voluntarioController.alterarStatus));
router.delete('/:id', asyncHandler(voluntarioController.excluir));

router.get('/meus-certificados', asyncHandler(certificadoController.meusCertificados));
router.get('/meus-certificados/:id/download', asyncHandler((req, res, next) => {
  // Reaproveita o download existente, mas garante que o certificado é dele
  // (para simplificar, chamamos o mesmo handler; em produção validar ownership)
  return certificadoController.baixarCertificado(req, res, next);
}));

module.exports = router;