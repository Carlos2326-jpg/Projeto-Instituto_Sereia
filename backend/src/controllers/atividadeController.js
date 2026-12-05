const atividadeModel = require('../models/atividadeModel');
const db = require('../config/database');

async function criarAtividade(req, res) {
  const { nome, carga_horaria, data_inicio, data_fim, voluntarios } = req.body;
  
  if (!nome || !carga_horaria || !data_inicio || !data_fim) {
    return res.status(400).json({ erro: 'Preencha todos os campos.' });
  }

  try {
    // 1. Cria a atividade
    const id = await atividadeModel.criar(nome, carga_horaria, data_inicio, data_fim, req.usuarioLogado.id);
    
    // 2. Verifica se o front mandou os voluntários e se é um array válido
    if (voluntarios && Array.isArray(voluntarios) && voluntarios.length > 0) {
      await atividadeModel.vincularVoluntarios(id, voluntarios);
    }

    res.status(201).json({ mensagem: 'Atividade criada com sucesso!', id });
  } catch (erro) {
    console.error("Erro ao criar atividade:", erro); // Vai printar no terminal se der ruim
    res.status(500).json({ erro: 'Erro ao criar atividade.' });
  }
}

async function listarAtividades(req, res) {
  try {
    const atividades = await atividadeModel.listarTodas();
    res.json(atividades);
  } catch (erro) {
    console.error("Erro ao listar atividades:", erro);
    res.status(500).json({ erro: 'Erro ao listar atividades.' });
  }
}

async function minhasAtividades(req, res) {
  try {
    const atividades = await atividadeModel.listarPorVoluntario(req.usuarioLogado.id);
    res.json(atividades);
  } catch (erro) {
    console.error("Erro ao listar minhas atividades:", erro);
    res.status(500).json({ erro: 'Erro ao listar suas atividades.' });
  }
}

module.exports = { criarAtividade, listarAtividades, minhasAtividades };