const voluntarioModel = require('../models/voluntarioModel');
const db = require('../config/database');
const { cpfValido, limparCpf, gerarIdentificadorSereia } = require('../utils/cpf');
const { vazioParaNulo, emailValido, telefoneValido, dataValida } = require('../utils/validators');

function validar(dados) {
  if (!dados.nome || dados.nome.trim() === '') return 'Nome é obrigatório.';
  if (!cpfValido(dados.cpf)) return 'CPF inválido. Confira os 11 números.';
  if (!emailValido(dados.email)) return 'E-mail inválido.';
  if (!telefoneValido(dados.telefone)) return 'Telefone inválido. Use DDD + número.';
  if (!dataValida(dados.data_nascimento)) return 'Data de nascimento inválida.';
  return null;
}

async function listar(req, res) {
  // Verifica se o usuário logado é admin
  const [user] = await db.query('SELECT tipo FROM usuarios WHERE id = ?', [req.usuarioLogado.id]);
  const isAdmin = user[0]?.tipo === 'admin';

  const dados = isAdmin
    ? await voluntarioModel.listarTodos()
    : await voluntarioModel.listarPorUsuario(req.usuarioLogado.id);

  res.json(dados);
}

async function buscar(req, res) {
  // 1. Descobre se quem está logado é admin
  const [user] = await db.query('SELECT tipo FROM usuarios WHERE id = ?', [req.usuarioLogado.id]);
  const isAdmin = user[0]?.tipo === 'admin';

  let encontrado;

  // 2. Se for admin, busca só pelo ID. Se não, busca pelo ID e pelo dono.
  if (isAdmin) {
    encontrado = await voluntarioModel.buscarPorId(req.params.id);
  } else {
    encontrado = await voluntarioModel.buscarPorIdEUsuario(req.params.id, req.usuarioLogado.id);
  }

  if (!encontrado) {
    return res.status(404).json({ erro: 'Voluntário não encontrado.' });
  }
  res.json(encontrado);
}

async function criar(req, res) {
  const donoId = req.usuarioLogado.id;
  const cpf = limparCpf(req.body.cpf);
  const codigo_sereia = gerarIdentificadorSereia(cpf, 'voluntario');

  const dados = {
    usuario_id: donoId,
    nome: String(req.body.nome || '').trim(),
    email: vazioParaNulo(req.body.email),
    telefone: vazioParaNulo(req.body.telefone),
    cpf,
    codigo_sereia,
    codigo_sereia: gerarIdentificadorSereia(cpf, 'voluntario'), // GERA O CÓDIGO
    sexo: vazioParaNulo(req.body.sexo),
    idade: vazioParaNulo(req.body.idade),
    estado_civil: vazioParaNulo(req.body.estado_civil),
    data_nascimento: vazioParaNulo(req.body.data_nascimento),
    cep: vazioParaNulo(req.body.cep),
    logradouro: vazioParaNulo(req.body.logradouro),
    numero: vazioParaNulo(req.body.numero),
    complemento: vazioParaNulo(req.body.complemento),
    bairro: vazioParaNulo(req.body.bairro),
    cidade: vazioParaNulo(req.body.cidade)
  };

  const erroValidacao = validar(dados);
  if (erroValidacao) {
    return res.status(400).json({ erro: erroValidacao });
  }

  const jaExiste = await voluntarioModel.existeCpfNoUsuario(cpf, donoId);
  if (jaExiste) {
    return res.status(409).json({ erro: 'Você já cadastrou um voluntário com este CPF.' });
  }

  const id = await voluntarioModel.criar(dados);
  res.status(201).json({ mensagem: 'Voluntário cadastrado com sucesso!', id });
}

async function atualizar(req, res) {
  const donoId = req.usuarioLogado.id;
  const { id } = req.params;
  const cpf = limparCpf(req.body.cpf);

  const atual = await voluntarioModel.buscarPorIdEUsuario(id, donoId);
  if (!atual) return res.status(404).json({ erro: 'Voluntário não encontrado.' });
  if (atual.status === 'Falecido') {
    return res.status(403).json({ erro: 'Não é possível editar os dados de um voluntário falecido por questões de segurança.' });
  }

  const dados = {
    nome: String(req.body.nome || '').trim(),
    email: vazioParaNulo(req.body.email),
    telefone: vazioParaNulo(req.body.telefone),
    cpf,
    sexo: vazioParaNulo(req.body.sexo),
    idade: vazioParaNulo(req.body.idade),
    estado_civil: vazioParaNulo(req.body.estado_civil),
    data_nascimento: vazioParaNulo(req.body.data_nascimento),
    cep: vazioParaNulo(req.body.cep),
    logradouro: vazioParaNulo(req.body.logradouro),
    numero: vazioParaNulo(req.body.numero),
    complemento: vazioParaNulo(req.body.complemento),
    bairro: vazioParaNulo(req.body.bairro),
    cidade: vazioParaNulo(req.body.cidade)
  };

  const erroValidacao = validar(dados);
  if (erroValidacao) return res.status(400).json({ erro: erroValidacao });

  const jaExiste = await voluntarioModel.existeCpfNoUsuario(cpf, donoId, id);
  if (jaExiste) return res.status(409).json({ erro: 'Você já cadastrou outro voluntário com este CPF.' });

  const linhasAfetadas = await voluntarioModel.atualizar(id, donoId, dados);
  if (linhasAfetadas === 0) return res.status(404).json({ erro: 'Voluntário não encontrado.' });

  res.json({ mensagem: 'Voluntário atualizado com sucesso!' });
}

async function alterarStatus(req, res) {
  const { status } = req.body;
  const donoId = req.usuarioLogado.id;
  const { id } = req.params;

  if (!['Ativo', 'Inativo', 'Falecido'].includes(status)) {
    return res.status(400).json({ erro: 'Status inválido.' });
  }

  const atual = await voluntarioModel.buscarPorIdEUsuario(id, donoId);
  if (!atual) return res.status(404).json({ erro: 'Voluntário não encontrado.' });
  if (atual.status === 'Falecido') {
    return res.status(403).json({ erro: 'Este registro está bloqueado e não pode ter o status alterado.' });
  }

  const linhasAfetadas = await voluntarioModel.atualizarStatus(id, donoId, status);
  if (linhasAfetadas === 0) return res.status(404).json({ erro: 'Voluntário não encontrado.' });

  res.json({ mensagem: 'Status atualizado!' });
}

async function excluir(req, res) {
  const linhasAfetadas = await voluntarioModel.excluir(req.params.id, req.usuarioLogado.id);
  if (linhasAfetadas === 0) {
    return res.status(404).json({ erro: 'Voluntário não encontrado.' });
  }
  res.json({ mensagem: 'Voluntário deletado com sucesso!' });
}

module.exports = {
  listar,
  buscar,
  criar,
  atualizar,
  alterarStatus,
  excluir
};