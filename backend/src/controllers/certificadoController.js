const crypto = require('crypto');
const path = require('path');
const db = require('../config/database');
const { gerarCertificadoPdf } = require('../utils/gerarCertificadoPdf');
const { formatarCpf } = require('../utils/cpf'); // Precisaremos criar essa função no cpf.js

async function emitirCertificado(req, res) {
  const { id } = req.params; // ID do voluntário
  const { evento, carga_horaria, data_inicio, data_fim } = req.body;

  if (!evento || !carga_horaria || !data_inicio || !data_fim) {
    return res.status(400).json({ erro: 'Preencha todos os campos do certificado.' });
  }

  try {
    // 1. Busca dados do voluntário
    const [voluntario] = await db.query('SELECT nome, cpf FROM voluntarios WHERE id = ?', [id]);
    if (!voluntario[0]) return res.status(404).json({ erro: 'Voluntário não encontrado.' });

    // 2. Gera o código de validação único (ex: CERT-2026-A1B2C3)
    const codigoValidacao = `CERT-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    // 3. Formata o período (ex: 01/01/2023 a 31/12/2023)
    const dtInicio = new Date(data_inicio + 'T00:00:00').toLocaleDateString('pt-BR');
    const dtFim = new Date(data_fim + 'T00:00:00').toLocaleDateString('pt-BR');
    const periodo = `${dtInicio} a ${dtFim}`;

    // 4. Salva no banco
    const [result] = await db.query(
      `INSERT INTO certificados (voluntario_id, evento, carga_horaria, data_inicio, data_fim, codigo_validacao) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id, evento, carga_horaria, data_inicio, data_fim, codigoValidacao]
    );

    // 5. Prepara os dados para o PDF
    const dadosPdf = {
      nome: voluntario[0].nome,
      cpfMascarado: formatarCpf(voluntario[0].cpf), // Ex: ***.935.808-**
      evento,
      carga_horaria,
      periodo,
      codigo_validacao: codigoValidacao
    };

    // 6. Gera o PDF
    const nomeArquivo = `certificado-${result.insertId}.pdf`;
    const caminhoCompleto = path.resolve(__dirname, '..', '..', 'uploads', nomeArquivo);

    await gerarCertificadoPdf(dadosPdf, caminhoCompleto);

    res.status(201).json({
      mensagem: 'Certificado emitido com sucesso!',
      certificadoId: result.insertId,
      arquivoUrl: `/uploads/${nomeArquivo}`
    });

  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao emitir o certificado.' });
  }
}

async function baixarCertificado(req, res) {
  const { id } = req.params;
  const [cert] = await db.query('SELECT id FROM certificados WHERE id = ?', [id]);

  if (!cert[0]) return res.status(404).json({ erro: 'Certificado não encontrado.' });

  const caminho = path.resolve(__dirname, '..', '..', 'uploads', `certificado-${id}.pdf`);
  res.download(caminho, `certificado-${id}.pdf`);
}
// Retorna os certificados do voluntário logado
async function meusCertificados(req, res) {
  // Como o voluntário comum tem 1 registro em `voluntarios` vinculado ao `usuario_id`
  const [voluntario] = await db.query(
    'SELECT id FROM voluntarios WHERE usuario_id = ?',
    [req.usuarioLogado.id]
  );

  if (!voluntario[0]) {
    return res.status(404).json({ erro: 'Voluntário não encontrado para este usuário.' });
  }

  const [certificados] = await db.query(
    `SELECT id, evento, carga_horaria,
            DATE_FORMAT(data_inicio, '%Y-%m-%d') AS data_inicio,
            DATE_FORMAT(data_fim, '%Y-%m-%d') AS data_fim,
            codigo_validacao,
            DATE_FORMAT(data_emissao, '%Y-%m-%d') AS data_emissao
     FROM certificados
     WHERE voluntario_id = ?
     ORDER BY data_emissao DESC`,
    [voluntario[0].id]
  );

  res.json(certificados);
}

async function emitirPorAtividade(req, res) {
  const { atividadeId } = req.params;

  try {
    const [vinculo] = await db.query(`
      SELECT va.id as vinculo_id, a.nome as evento, a.carga_horaria, a.data_inicio, a.data_fim,
             v.id as voluntario_id, v.nome, v.cpf
      FROM voluntarios_atividades va
      JOIN atividades a ON a.id = va.atividade_id
      JOIN voluntarios v ON v.id = va.voluntario_id
      WHERE a.id = ? AND v.usuario_id = ? AND va.certificado_emitido = FALSE
    `, [atividadeId, req.usuarioLogado.id]);

    if (!vinculo[0]) {
      return res.status(400).json({ erro: 'Atividade não encontrada ou certificado já emitido.' });
    }

    const dados = vinculo[0];
    const codigoValidacao = `CERT-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    // Formata o período para o PDF: "01/01/2024 a 05/01/2024"
    const dtInicio = new Date(dados.data_inicio + 'T00:00:00').toLocaleDateString('pt-BR');
    const dtFim = new Date(dados.data_fim + 'T00:00:00').toLocaleDateString('pt-BR');
    const periodo = `${dtInicio} a ${dtFim}`;

    // Salva na tabela de certificados
    const [result] = await db.query(
      `INSERT INTO certificados (voluntario_id, evento, carga_horaria, data_inicio, data_fim, codigo_validacao) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [dados.voluntario_id, dados.evento, dados.carga_horaria, dados.data_inicio, dados.data_fim, codigoValidacao]
    );

    // Prepara os dados para o PDF
    const dadosPdf = {
      nome: dados.nome,
      cpfMascarado: formatarCpf(dados.cpf),
      evento: dados.evento,
      carga_horaria: dados.carga_horaria,
      periodo: periodo, // Agora vai "01/01/2024 a 05/01/2024"
      codigo_validacao: codigoValidacao
    };

    // Gera o PDF
    const nomeArquivo = `certificado-${result.insertId}.pdf`;
    const caminhoCompleto = path.resolve(__dirname, '..', '..', 'uploads', nomeArquivo);
    await gerarCertificadoPdf(dadosPdf, caminhoCompleto);

    // Marca como emitido
    await db.query('UPDATE voluntarios_atividades SET certificado_emitido = TRUE WHERE id = ?', [dados.vinculo_id]);

    res.status(201).json({
      mensagem: 'Certificado emitido!',
      certificadoId: result.insertId,
      arquivoUrl: `/uploads/${nomeArquivo}`
    });

  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao emitir certificado.' });
  }
}


module.exports = {
  emitirCertificado,
  baixarCertificado,
  meusCertificados,
  emitirPorAtividade
};