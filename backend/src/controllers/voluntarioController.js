const voluntarioModel = require('../models/voluntarioModel');
const usuarioModel = require('../models/usuarioModel');
const { cpfValido, limparCpf, gerarIdentificadorSereia } = require('../utils/cpf');
const { vazioParaNulo, emailValido, telefoneValido, dataValida } = require('../utils/validators');
const db = require('../config/database');
const bcrypt = require('bcryptjs');

// Função auxiliar de validação
function validar(dados) {
  if (!dados.nome || dados.nome.trim() === '') return 'Nome é obrigatório.';
  if (!cpfValido(dados.cpf)) return 'CPF inválido. Confira os 11 números.';
  if (!emailValido(dados.email)) return 'E-mail inválido.';
  if (!telefoneValido(dados.telefone)) return 'Telefone inválido. Use DDD + número.';
  if (!dataValida(dados.data_nascimento)) return 'Data de nascimento inválida.';
  return null;
}

async function listar(req, res) {
    try {
        // Verifica o tipo do usuário logado
        const [user] = await db.query('SELECT tipo FROM usuarios WHERE id = ?', [req.usuarioLogado.id]);
        const isAdmin = user[0]?.tipo === 'admin';

        // Se for admin, pega todos. Se for voluntário, pega só os do usuário.
        const dados = isAdmin 
            ? await voluntarioModel.listarTodos() 
            : await voluntarioModel.listarPorUsuario(req.usuarioLogado.id);
            
        res.json(dados);
    } catch (erro) {
        console.error("Erro ao listar voluntários:", erro);
        res.status(500).json({ erro: 'Erro ao buscar voluntários.' });
    }
}

async function buscar(req, res) {
  const db = require('../config/database');
  const [user] = await db.query('SELECT tipo FROM usuarios WHERE id = ?', [req.usuarioLogado.id]);
  const isAdmin = user[0]?.tipo === 'admin';

  let encontrado;
  if (isAdmin) {
    encontrado = await voluntarioModel.buscarPorId(req.params.id);
  } else {
    encontrado = await voluntarioModel.buscarPorIdEUsuario(req.params.id, req.usuarioLogado.id);
  }

  if (!encontrado) return res.status(404).json({ erro: 'Voluntário não encontrado.' });
  res.json(encontrado);
}

async function criar(req, res) {
  const donoId = req.usuarioLogado.id; // ID de quem está logado criando
  const cpf = limparCpf(req.body.cpf);
  const email = String(req.body.email || '').trim();
  const senha = String(req.body.senha || '');

  if (!email || !senha || senha.length < 8) {
    return res.status(400).json({ erro: 'E-mail e senha (mínimo 8 caracteres) são obrigatórios para criar o acesso.' });
  }

  const dados = {
    usuario_id: donoId,
    nome: String(req.body.nome || '').trim(),
    email: email,
    telefone: vazioParaNulo(req.body.telefone),
    cpf: cpf,
    codigo_sereia: gerarIdentificadorSereia(cpf, 'voluntario'),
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

  try {
    const jaExiste = await voluntarioModel.existeCpfNoUsuario(cpf, donoId);
    if (jaExiste) return res.status(409).json({ erro: 'Você já cadastrou um voluntário com este CPF.' });

    // 1. Cria o usuário
    const senhaHash = await bcrypt.hash(senha, 10);
    const usuarioId = await usuarioModel.criar({
      nome: dados.nome,
      usuario: email,
      senhaHash,
      tipo: 'voluntario'
    });

    // 2. O dono do registro agora é o próprio voluntário (para ele conseguir ver os próprios certificados)
    dados.usuario_id = usuarioId;

    // 3. Cria o voluntário
    const id = await voluntarioModel.criar(dados);
    res.status(201).json({ mensagem: 'Voluntário e acesso criados com sucesso!', id });
  } catch (erro) {
    if (erro.code === 'ER_DUP_ENTRY') return res.status(409).json({ erro: 'Este e-mail já está em uso.' });
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao cadastrar voluntário.' });
  }
}

async function atualizar(req, res) {
  const donoId = req.usuarioLogado.id;
  const { id } = req.params;
  const cpf = limparCpf(req.body.cpf);

  const dados = {
    nome: String(req.body.nome || '').trim(),
    email: vazioParaNulo(req.body.email),
    telefone: vazioParaNulo(req.body.telefone),
    cpf: cpf,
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

  try {
    const jaExiste = await voluntarioModel.existeCpfNoUsuario(cpf, donoId, id);
    if (jaExiste) return res.status(409).json({ erro: 'Você já cadastrou outro voluntário com este CPF.' });

    const linhasAfetadas = await voluntarioModel.atualizar(id, donoId, dados);
    if (linhasAfetadas === 0) return res.status(404).json({ erro: 'Voluntário não encontrado.' });

    res.json({ mensagem: 'Voluntário atualizado com sucesso!' });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao atualizar voluntário.' });
  }
}

async function alterarStatus(req, res) {
  const { status } = req.body;
  if (!['Ativo', 'Inativo', 'Falecido'].includes(status)) {
    return res.status(400).json({ erro: 'Status inválido.' });
  }

  const atual = await voluntarioModel.buscarPorIdEUsuario(req.params.id, req.usuarioLogado.id);
  if (!atual) return res.status(404).json({ erro: 'Voluntário não encontrado.' });
  if (atual.status === 'Falecido') return res.status(403).json({ erro: 'Este registro está bloqueado.' });

  const linhasAfetadas = await voluntarioModel.atualizarStatus(req.params.id, req.usuarioLogado.id, status);
  if (linhasAfetadas === 0) return res.status(404).json({ erro: 'Voluntário não encontrado.' });

  res.json({ mensagem: 'Status atualizado!' });
}

async function excluir(req, res) {
  const linhasAfetadas = await voluntarioModel.excluir(req.params.id, req.usuarioLogado.id);
  if (linhasAfetadas === 0) return res.status(404).json({ erro: 'Voluntário não encontrado.' });
  res.json({ mensagem: 'Voluntário deletado com sucesso!' });
}

module.exports = { listar, buscar, criar, atualizar, alterarStatus, excluir };