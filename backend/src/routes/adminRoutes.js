const express = require('express');
const { asyncHandler } = require('../middlewares/errorHandler');
const { autenticar } = require('../middlewares/auth');
const { isAdmin } = require('../middlewares/isAdmin');
const adminController = require('../controllers/adminController');

const router = express.Router();

router.use(autenticar, isAdmin); // Protege todas as rotas abaixo

router.get('/termos', asyncHandler(adminController.listarTermos));
router.patch('/termos/:id', asyncHandler(adminController.avaliarTermo));
router.get('/termos/:id/download', asyncHandler(adminController.baixarTermo));

module.exports = router;