const bcrypt = require('bcryptjs');
const usuarioModel = require('../models/usuarioModel');

async function listar(req, res) {
  const usuarios = await usuarioModel.listar();
  res.json(usuarios);
}

async function criar(req, res) {
  const nome = String(req.body.nome || '').trim();
  const usuario = String(req.body.usuario || '').trim();
  const senha = String(req.body.senha || '');

  if (nome.length < 3 || usuario.length < 3 || /\s/.test(usuario)) {
    return res.status(400).json({ erro: 'Nome ou usuário inválido. O usuário não pode ter espaços.' });
  }
  if (senha.length < 8) {
    return res.status(400).json({ erro: 'A senha precisa ter pelo menos 8 caracteres.' });
  }

  const senhaHash = await bcrypt.hash(senha, 10);
  const id = await usuarioModel.criar({ nome, usuario, senhaHash });
  res.status(201).json({ mensagem: 'Usuário criado com sucesso!', id });
}

async function excluir(req, res) {
  const id = Number(req.params.id);

  if (id === req.usuarioLogado.id) {
    return res.status(400).json({ erro: 'Você não pode excluir o seu próprio usuário.' });
  }

  const total = await usuarioModel.contar();
  if (total <= 1) {
    return res.status(400).json({ erro: 'Não é possível excluir o último usuário.' });
  }

  const linhasAfetadas = await usuarioModel.excluir(id);
  if (linhasAfetadas === 0) {
    return res.status(404).json({ erro: 'Usuário não encontrado.' });
  }
  res.json({ mensagem: 'Usuário excluído com sucesso!' });
}

module.exports = { listar, criar, excluir };