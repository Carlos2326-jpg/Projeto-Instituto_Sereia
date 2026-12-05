const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const db = require('../config/database');
const { limparCpf, gerarIdentificadorSereia } = require('../utils/cpf');
const { gerarTermoPdf } = require('../utils/gerarTermoPdf');

// Tela 1: Recebe os dados do form e gera o PDF para download
async function gerarTermo(req, res) {
  const { nome, cpf, email, telefone, logradouro, numero, bairro, cidade } = req.body;
  
  if (!nome || !cpf || !email) {
    return res.status(400).json({ erro: 'Nome, CPF e e-mail são obrigatórios.' });
  }

  try {
    // Gera um ID temporário para o arquivo no servidor
    const hash = crypto.randomBytes(4).toString('hex');
    const nomeArquivoFisico = `termo-pendente-${hash}.pdf`;
    const caminhoCompleto = path.resolve(__dirname, '..', '..', 'uploads', nomeArquivoFisico);

    // Gera um código Sereia provisório (já que ele ainda não está no banco)
    // Isso serve para aparecer no PDF dele
    const codigo_sereia_temp = gerarIdentificadorSereia(limparCpf(cpf), 'voluntario');

    const dadosParaPdf = {
      id: hash, 
      codigo_sereia: codigo_sereia_temp,
      nome, cpf: limparCpf(cpf), email, telefone, logradouro, numero, bairro, cidade
    };

    await gerarTermoPdf(dadosParaPdf, caminhoCompleto);

    // NOVO: Prepara o nome bonito para o download
    const dataAtual = new Date().toLocaleDateString('pt-BR').replace(/\//g, '-');
    const nomeVoluntario = nome.replace(/\s+/g, '_');
    const nomeDownload = `Termo_Adesao_${nomeVoluntario}_${dataAtual}.pdf`;

    // Em vez de mandar a URL, mandamos o arquivo direto para download!
    res.download(caminhoCompleto, nomeDownload, (err) => {
      if (err) console.error("Erro no download:", err);
      // Como o frontend vai receber o arquivo direto, deletamos ele do servidor depois
      if (fs.existsSync(caminhoCompleto)) {
        fs.unlinkSync(caminhoCompleto);
      }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro ao gerar o termo.' });
  }
}

// Tela 2: Recebe o formulário final + o PDF assinado
async function finalizarCadastro(req, res) {
  const { nome, cpf, email, telefone, senha, cidade } = req.body;
  const arquivoAssinado = req.file;

  if (!arquivoAssinado) {
    return res.status(400).json({ erro: 'Você precisa enviar o termo assinado em PDF.' });
  }

  if (!senha || senha.length < 8) {
    return res.status(400).json({ erro: 'A senha precisa ter pelo menos 8 caracteres.' });
  }

  // Inicia a transação
  const conexao = await db.getConnection();
  await conexao.beginTransaction();

  try {
    // 1. Verifica se o e-mail já existe
    const [userExistente] = await conexao.query('SELECT id FROM usuarios WHERE usuario = ?', [email]);
    if (userExistente.length > 0) {
      throw new Error('Este e-mail já está cadastrado.');
    }

    // 2. Cria o usuário (login = email)
    const senhaHash = await bcrypt.hash(senha, 10);
    const [userResult] = await conexao.query(
      "INSERT INTO usuarios (nome, usuario, senha_hash, tipo) VALUES (?, ?, ?, 'voluntario')",
      [nome, email, senhaHash]
    );
    const usuarioId = userResult.insertId;

    // 3. Gera o código sereia e cria o voluntário
    const cpfLimpo = limparCpf(cpf);
    if (!cpfLimpo) throw new Error('CPF inválido.');

    const codigoSereia = gerarIdentificadorSereia(cpfLimpo, 'voluntario');

    await conexao.query(
      `INSERT INTO voluntarios (usuario_id, nome, email, telefone, cpf, codigo_sereia, cidade, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, 'Ativo')`,
      [usuarioId, nome, email, telefone, cpfLimpo, codigoSereia, cidade || null]
    );

    // 4. Registra o termo com status Pendente
    await conexao.query(
      `INSERT INTO termos_voluntarios (usuario_id, arquivo_assinado, status) 
       VALUES (?, ?, 'Pendente')`,
      [usuarioId, arquivoAssinado.filename]
    );

    // Efetiva no banco
    await conexao.commit();
    res.status(201).json({ mensagem: 'Cadastro realizado! Aguarde a aprovação do seu termo pelo administrador.' });

  } catch (err) {
    // Desfaz tudo se der erro
    await conexao.rollback();
    console.error('Erro ao finalizar cadastro:', err);

    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ erro: 'E-mail ou CPF já cadastrado.' });
    }
    if (err.message.includes('e-mail')) {
      return res.status(409).json({ erro: err.message });
    }
    return res.status(500).json({ erro: 'Erro ao finalizar o cadastro. Tente novamente.' });
  } finally {
    conexao.release();
  }
}

module.exports = { gerarTermo, finalizarCadastro };