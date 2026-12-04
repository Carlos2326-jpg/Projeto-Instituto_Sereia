const express = require('express');
const multer = require('multer');
const multerConfig = require('../config/multer');
const registroController = require('../controllers/registroController');

const router = express.Router();
const upload = multer(multerConfig);

// Rota 1: Gera o PDF do termo (recebe dados, devolve URL)
router.post('/termo', registroController.gerarTermo);

// Rota 2: Finaliza o cadastro (recebe os dados + o PDF assinado via multipart)
router.post('/finalizar', upload.single('termo_assinado'), registroController.finalizarCadastro);

module.exports = router;