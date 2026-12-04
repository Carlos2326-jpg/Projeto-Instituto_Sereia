const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const db = require('../config/database'); // Para buscar dados do voluntário
const usuarioModel = require('../models/usuarioModel');
const { limparCpf } = require('../utils/cpf');
const { gerarTermoPdf } = require('../utils/gerarTermoPdf');

// Tela 1: Recebe os dados do form e gera o PDF para download
async function gerarTermo(req, res) {
  const { nome, cpf, email, telefone, logradouro, numero, bairro, cidade } = req.body;
  
  if (!nome || !cpf || !email) {
    return res.status(400).json({ erro: 'Nome, CPF e e-mail são obrigatórios.' });
  }

  try {
    const hash = crypto.randomBytes(4).toString('hex');
    const nomeArquivo = `termo-pendente-${hash}.pdf`;
    const caminhoCompleto = path.resolve(__dirname, '..', '..', 'uploads', nomeArquivo);

    // --- NOVO: Garante que a pasta uploads existe antes de gerar o PDF ---
    const pastaUploads = path.resolve(__dirname, '..', '..', 'uploads');
    if (!fs.existsSync(pastaUploads)) {
      fs.mkdirSync(pastaUploads, { recursive: true });
    }
    // -------------------------------------------------------------------

    const dadosParaPdf = {
      id: hash,
      nome, cpf: limparCpf(cpf), email, telefone, logradouro, numero, bairro, cidade
    };

    await gerarTermoPdf(dadosParaPdf, caminhoCompleto);

    res.json({ 
      mensagem: 'Termo gerado com sucesso. Faça o download e envie assinado.', 
      arquivoUrl: `/uploads/${nomeArquivo}` 
    });
  } catch (err) {
    console.error('❌ ERRO AO GERAR PDF:', err);
    // --- NOVO: retorna o erro real para facilitar o debug ---
    res.status(500).json({ 
      erro: 'Erro ao gerar o termo.',
      detalhe: err.message 
    });
  }
}

// Tela 2: Recebe o formulário final + o PDF assinado
async function finalizarCadastro(req, res) {
  const { nome, cpf, email, telefone, senha } = req.body;
  const arquivoAssinado = req.file;

  if (!arquivoAssinado) {
    return res.status(400).json({ erro: 'Você precisa enviar o termo assinado em PDF.' });
  }

  if (!senha || senha.length < 8) {
    return res.status(400).json({ erro: 'A senha precisa ter pelo menos 8 caracteres.' });
  }

  try {
    // 1. Cria o usuário (login = email)
    const senhaHash = await bcrypt.hash(senha, 10);
    const usuarioId = await usuarioModel.criar({
      nome,
      usuario: email, // Login será o e-mail
      senhaHash
    });

    // 2. Atualiza o tipo do usuário para 'voluntario'
    await db.query("UPDATE usuarios SET tipo = 'voluntario' WHERE id = ?", [usuarioId]);

    // 3. Cria o voluntário atrelado a esse usuário
    await db.query(
      `INSERT INTO voluntarios (usuario_id, nome, email, telefone, cpf, cidade) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [usuarioId, nome, email, telefone, limparCpf(cpf), cidade || null]
    );

    // 4. Registra o termo com status Pendente
    await db.query(
      `INSERT INTO termos_voluntarios (usuario_id, arquivo_assinado, status) 
       VALUES (?, ?, 'Pendente')`,
      [usuarioId, arquivoAssinado.filename]
    );

    res.status(201).json({ mensagem: 'Cadastro realizado! Aguarde a aprovação do seu termo pelo administrador.' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ erro: 'Este e-mail já está cadastrado.' });
    }
    console.error(err);
    res.status(500).json({ erro: 'Erro ao finalizar o cadastro.' });
  }
}

module.exports = { gerarTermo, finalizarCadastro };