const assistidoModel = require('../models/assistidoModel');
const db = require('../config/database');
const { cpfValido, limparCpf, gerarIdentificadorSereia } = require('../utils/cpf');
const { vazioParaNulo, emailValido, telefoneValido, dataValida } = require('../utils/validators');

function lerAssistido(body) {
  return {
    nome: String(body.nome || '').trim(),
    cpf: vazioParaNulo(limparCpf(body.cpf)),
    data_nascimento: vazioParaNulo(body.data_nascimento),
    email: vazioParaNulo(body.email),
    telefone: String(body.telefone || '').trim(),
    cep: vazioParaNulo(body.cep),
    logradouro: vazioParaNulo(body.logradouro),
    numero: vazioParaNulo(body.numero),
    complemento: vazioParaNulo(body.complemento),
    bairro: vazioParaNulo(body.bairro),
    cidade: vazioParaNulo(body.cidade)
  };
}

function validar(a) {
  if (a.nome === '' || a.telefone === '') {
    return 'Nome e telefone são obrigatórios.';
  }
  if (a.cpf && !cpfValido(a.cpf)) {
    return 'CPF inválido. Confira os 11 números.';
  }
  if (!emailValido(a.email)) return 'E-mail inválido.';
  if (!telefoneValido(a.telefone)) return 'Telefone inválido. Use DDD + número.';
  if (!dataValida(a.data_nascimento)) return 'Data de nascimento inválida.';
  return null;
}

async function listar(req, res) {
  // Verifica se o usuário logado é admin
  const [user] = await db.query('SELECT tipo FROM usuarios WHERE id = ?', [req.usuarioLogado.id]);
  const isAdmin = user[0]?.tipo === 'admin';

  const dados = isAdmin
    ? await assistidoModel.listarTodos()
    : await assistidoModel.listarPorUsuario(req.usuarioLogado.id);

  res.json(dados);
}

async function buscar(req, res) {
  const encontrado = await assistidoModel.buscarPorIdEUsuario(req.params.id, req.usuarioLogado.id);
  if (!encontrado) {
    return res.status(404).json({ erro: 'Pessoa assistida não encontrada.' });
  }
  res.json(encontrado);
}

async function criar(req, res) {
  const a = lerAssistido(req.body);
  const erroValidacao = validar(a);
  if (erroValidacao) {
    return res.status(400).json({ erro: erroValidacao });
  }

  // GERA O CÓDIGO (se o assistido tiver CPF)
  const codigoSereia = a.cpf ? gerarIdentificadorSereia(a.cpf, 'assistido') : null;

  const id = await assistidoModel.criar({
    ...a,
    usuario_id: req.usuarioLogado.id,
    codigo_sereia: codigoSereia
  });

  res.status(201).json({ mensagem: 'Pessoa assistida cadastrada com sucesso!', id });
}

async function atualizar(req, res) {
  const a = lerAssistido(req.body);
  const erroValidacao = validar(a);
  if (erroValidacao) {
    return res.status(400).json({ erro: erroValidacao });
  }

  const atual = await assistidoModel.buscarPorIdEUsuario(req.params.id, req.usuarioLogado.id);
  if (!atual) return res.status(404).json({ erro: 'Pessoa assistida não encontrada.' });
  if (atual.status === 'Falecido') {
    return res.status(403).json({ erro: 'Não é possível editar os dados de uma pessoa falecida por questões de segurança.' });
  }

  const linhasAfetadas = await assistidoModel.atualizar(req.params.id, req.usuarioLogado.id, a);
  if (linhasAfetadas === 0) return res.status(404).json({ erro: 'Pessoa assistida não encontrada.' });

  res.json({ mensagem: 'Pessoa assistida atualizada com sucesso!' });
}

async function alterarStatus(req, res) {
  const { status } = req.body;
  if (!['Ativo', 'Inativo', 'Falecido'].includes(status)) {
    return res.status(400).json({ erro: 'Status inválido.' });
  }

  const atual = await assistidoModel.buscarPorIdEUsuario(req.params.id, req.usuarioLogado.id);
  if (!atual) return res.status(404).json({ erro: 'Pessoa assistida não encontrada.' });
  if (atual.status === 'Falecido') {
    return res.status(403).json({ erro: 'Este registro está bloqueado e não pode ter o status alterado.' });
  }

  const linhasAfetadas = await assistidoModel.atualizarStatus(req.params.id, req.usuarioLogado.id, status);
  if (linhasAfetadas === 0) return res.status(404).json({ erro: 'Pessoa assistida não encontrada.' });

  res.json({ mensagem: 'Status atualizado!' });
}

async function excluir(req, res) {
  const linhasAfetadas = await assistidoModel.excluir(req.params.id, req.usuarioLogado.id);
  if (linhasAfetadas === 0) {
    return res.status(404).json({ erro: 'Pessoa assistida não encontrada.' });
  }
  res.json({ mensagem: 'Pessoa assistida excluída com sucesso!' });
}

module.exports = { listar, buscar, criar, atualizar, alterarStatus, excluir };