const express = require('express');
const { asyncHandler } = require('../middlewares/errorHandler');
const { autenticar } = require('../middlewares/auth');
const { isAdmin } = require('../middlewares/isAdmin'); // Importa a proteção de admin

const voluntarioController = require('../controllers/voluntarioController');
const atividadeController = require('../controllers/atividadeController');
const certificadoController = require('../controllers/certificadoController');

const router = express.Router();

router.use(autenticar);

// Retorna as atividades que o voluntário logado participou
router.get('/minhas-atividades', asyncHandler(atividadeController.minhasAtividades));

// Retorna os certificados já emitidos para o voluntário logado
router.get('/meus-certificados', asyncHandler(certificadoController.meusCertificados));

// Emite o certificado do voluntário logado para uma atividade específica
router.post('/emitir-certificado/:atividadeId', asyncHandler(certificadoController.emitirPorAtividade));


// ROTAS DE ADMIN (Gestão de Voluntários)

// Aplica o bloqueio de Admin para todas as rotas abaixo
router.use(isAdmin);

// Listar todos os voluntários (o controller agora checa se é admin e lista todos)
router.get('/', asyncHandler(voluntarioController.listar));

// Buscar um voluntário específico pelo ID
router.get('/:id', asyncHandler(voluntarioController.buscar));

// Cadastrar um novo voluntário
router.post('/', asyncHandler(voluntarioController.criar));

// Atualizar um voluntário
router.put('/:id', asyncHandler(voluntarioController.atualizar));

// Alterar status (Ativo, Inativo, Falecido)
router.patch('/:id/status', asyncHandler(voluntarioController.alterarStatus));

// Excluir um voluntário
router.delete('/:id', asyncHandler(voluntarioController.excluir));

module.exports = router;