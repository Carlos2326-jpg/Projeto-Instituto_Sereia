const express = require('express');
const { asyncHandler } = require('../middlewares/errorHandler');
const { autenticar } = require('../middlewares/auth');
const voluntarioController = require('../controllers/voluntarioController');

const router = express.Router();

router.use(autenticar);

router.get('/', asyncHandler(voluntarioController.listar));
router.get('/:id', asyncHandler(voluntarioController.buscar));
router.post('/', asyncHandler(voluntarioController.criar));
router.put('/:id', asyncHandler(voluntarioController.atualizar));
router.patch('/:id/status', asyncHandler(voluntarioController.alterarStatus));
router.delete('/:id', asyncHandler(voluntarioController.excluir));

module.exports = router;