const express = require('express');
const { asyncHandler } = require('../middlewares/errorHandler');
const { autenticar } = require('../middlewares/auth');
const usuarioController = require('../controllers/usuarioController');

const router = express.Router();

router.use(autenticar);

router.get('/', asyncHandler(usuarioController.listar));
router.post('/', asyncHandler(usuarioController.criar));
router.delete('/:id', asyncHandler(usuarioController.excluir));

module.exports = router;