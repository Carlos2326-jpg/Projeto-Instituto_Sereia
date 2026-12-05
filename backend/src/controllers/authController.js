const bcrypt = require('bcryptjs');
const usuarioModel = require('../models/usuarioModel');
const db = require('../config/database'); // Necessário para checar a tabela de termos
const { assinarToken } = require('../utils/jwt');
const { estaBloqueado, registrarErro, limparTentativas } = require('../middlewares/rateLimit');

async function login(req, res) {
    const ip = req.ip;

    if (estaBloqueado(ip)) {
        return res.status(429).json({ erro: 'Muitas tentativas. Aguarde 15 minutos e tente de novo.' });
    }

    const usuario = String(req.body.usuario || '').trim();
    const senha = String(req.body.senha || '');

    if (usuario === '' || senha === '') {
        return res.status(400).json({ erro: 'Informe o usuário e a senha.' });
    }

    const encontrado = await usuarioModel.buscarPorUsuario(usuario);
    const mensagemErro = 'Usuário ou senha incorretos.';

    if (!encontrado) {
        registrarErro(ip);
        return res.status(401).json({ erro: mensagemErro });
    }

    const senhaCerta = await bcrypt.compare(senha, encontrado.senha_hash);
    if (!senhaCerta) {
        registrarErro(ip);
        return res.status(401).json({ erro: mensagemErro });
    }

    limparTentativas(ip);

    // Verifica se o voluntário tem termo aprovado
    if (encontrado.tipo === 'voluntario') {
        const [termo] = await db.query(
            "SELECT status FROM termos_voluntarios WHERE usuario_id = ? ORDER BY id DESC LIMIT 1", 
            [encontrado.id]
        );
        
        if (!termo[0] || termo[0].status !== 'Aprovado') {
            return res.status(403).json({ 
                erro: 'Seu cadastro ainda está em análise. Aguarde a aprovação do seu termo de voluntário.',
                pendente: true 
            });
        }
    }

    // Assina o token
    const token = assinarToken({ id: encontrado.id, usuario: encontrado.usuario });
    
    // 👇 AQUI ESTÁ O SEGREDO: Retorna o tipo que veio do banco
    res.json({ 
        token, 
        nome: encontrado.nome, 
        tipo: encontrado.tipo 
    });
}

async function trocarSenha(req, res) {
    const chave = `troca-${req.usuarioLogado.id}`;

    if (estaBloqueado(chave)) {
        return res.status(429).json({ erro: 'Muitas tentativas. Aguarde 15 minutos e tente de novo.' });
    }

    const senhaAtual = String(req.body.senhaAtual || '');
    const senhaNova = String(req.body.senhaNova || '');

    if (senhaAtual === '' || senhaNova === '') {
        return res.status(400).json({ erro: 'Informe a senha atual e a nova senha.' });
    }
    if (senhaNova.length < 8) {
        return res.status(400).json({ erro: 'A nova senha precisa ter pelo menos 8 caracteres.' });
    }
    if (senhaNova === senhaAtual) {
        return res.status(400).json({ erro: 'A nova senha precisa ser diferente da atual.' });
    }

    const encontrado = await usuarioModel.buscarPorId(req.usuarioLogado.id);
    if (!encontrado) {
        return res.status(500).json({ erro: 'Erro ao trocar a senha' });
    }

    const senhaCerta = await bcrypt.compare(senhaAtual, encontrado.senha_hash);
    if (!senhaCerta) {
        registrarErro(chave);
        return res.status(400).json({ erro: 'A senha atual está incorreta.' });
    }

    const novoHash = await bcrypt.hash(senhaNova, 10);
    await usuarioModel.atualizarSenha(req.usuarioLogado.id, novoHash);
    limparTentativas(chave);
    
    res.json({ mensagem: 'Senha trocada com sucesso!' });
}

module.exports = { login, trocarSenha };