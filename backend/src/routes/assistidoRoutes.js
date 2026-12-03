const express = require('express');
const { asyncHandler } = require('../middlewares/errorHandler');
const { autenticar } = require('../middlewares/auth');
const assistidoController = require('../controllers/assistidoController');

const router = express.Router();

router.use(autenticar);

router.get('/', asyncHandler(assistidoController.listar));
router.get('/:id', asyncHandler(assistidoController.buscar));
router.post('/', asyncHandler(assistidoController.criar));
router.put('/:id', asyncHandler(assistidoController.atualizar));
router.patch('/:id/status', asyncHandler(assistidoController.alterarStatus));
router.delete('/:id', asyncHandler(assistidoController.excluir));

module.exports = router;