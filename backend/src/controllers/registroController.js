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
  // Adicionado data_nascimento e complemento
  const { nome, cpf, email, telefone, senha, cidade, data_nascimento, complemento, bairro, logradouro, numero, cep } = req.body;
  const arquivoAssinado = req.file;

  if (!arquivoAssinado) {
    return res.status(400).json({ erro: 'Você precisa enviar o termo assinado em PDF.' });
  }

  if (!senha || senha.length < 8) {
    return res.status(400).json({ erro: 'A senha precisa ter pelo menos 8 caracteres.' });
  }

  const conexao = await db.getConnection();
  await conexao.beginTransaction();

  try {
    const senhaHash = await bcrypt.hash(senha, 10);

    const [userExistente] = await conexao.query('SELECT id FROM usuarios WHERE usuario = ?', [email]);
    if (userExistente.length > 0) throw new Error('Este e-mail já está cadastrado.');

    const [userResult] = await conexao.query(
      "INSERT INTO usuarios (nome, usuario, senha_hash, tipo) VALUES (?, ?, ?, 'voluntario')",
      [nome, email, senhaHash]
    );
    const usuarioId = userResult.insertId;

    const cpfLimpo = limparCpf(cpf);
    if (!cpfLimpo) throw new Error('CPF inválido.');

    // Atualizado com os novos campos
    await conexao.query(
      `INSERT INTO voluntarios (
        usuario_id, nome, email, telefone, cpf, cidade, data_nascimento, complemento, bairro, logradouro, numero, cep, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Ativo')`,
      [
        usuarioId, nome, email, telefone, cpfLimpo, cidade || null,
        data_nascimento || null, complemento || null, bairro || null,
        logradouro || null, numero || null, cep || null
      ]
    );

    await conexao.query(
      `INSERT INTO termos_voluntarios (usuario_id, arquivo_assinado, status) VALUES (?, ?, 'Pendente')`,
      [usuarioId, arquivoAssinado.filename]
    );

    await conexao.commit();
    res.status(201).json({ mensagem: 'Cadastro realizado! Aguarde a aprovação.' });

  } catch (err) {
    await conexao.rollback();
    console.error(err);
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ erro: 'E-mail ou CPF já cadastrado.' });
    if (err.message.includes('e-mail')) return res.status(409).json({ erro: err.message });
    return res.status(500).json({ erro: 'Erro ao finalizar o cadastro. Tente novamente.' });
  } finally {
    conexao.release();
  }
}

module.exports = { gerarTermo, finalizarCadastro };