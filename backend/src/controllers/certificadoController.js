const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const db = require('../config/database');
const { gerarCertificadoPdf } = require('../utils/gerarCertificadoPdf');
const { formatarCpf } = require('../utils/cpf');

// Emitir certificado a partir de uma atividade (chamado pelo Voluntário)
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

    // --- CORREÇÃO AQUI: Trata datas como Date ou String ---
    const formatarDataSegura = (dataOriginal) => {
      if (!dataOriginal) return 'Data não informada';
      // Se já for um objeto Date do JavaScript
      if (dataOriginal instanceof Date) {
        return dataOriginal.toLocaleDateString('pt-BR', { timeZone: 'UTC' });
      }
      // Se for string (formato YYYY-MM-DD)
      if (typeof dataOriginal === 'string') {
        const partes = dataOriginal.split('-');
        if (partes.length === 3) {
          return `${partes[2]}/${partes[1]}/${partes[0]}`;
        }
        return dataOriginal;
      }
      return 'Data inválida';
    };

    const dtInicio = formatarDataSegura(dados.data_inicio);
    const dtFim = formatarDataSegura(dados.data_fim);
    const periodo = `${dtInicio} a ${dtFim}`;

    // Salva na tabela de certificados
    const [result] = await db.query(
      `INSERT INTO certificados (voluntario_id, evento, carga_horaria, data_inicio, data_fim, codigo_validacao) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        dados.voluntario_id,
        dados.evento,
        dados.carga_horaria,
        dados.data_inicio,
        dados.data_fim,
        codigoValidacao
      ]
    );

    // Prepara os dados para o PDF
    const dadosPdf = {
      nome: dados.nome,
      cpfMascarado: formatarCpf(dados.cpf),
      evento: dados.evento,
      carga_horaria: dados.carga_horaria,
      periodo: periodo,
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
    console.error("Erro ao emitir certificado por atividade:", erro);
    res.status(500).json({ erro: 'Erro ao emitir certificado.' });
  }
}

// Baixar o certificado já emitido
async function baixarCertificado(req, res) {
  const { id } = req.params;

  try {
    // Puxa o certificado e o nome do voluntário
    const [cert] = await db.query(`
      SELECT c.evento, v.nome, c.id 
      FROM certificados c
      JOIN voluntarios v ON v.id = c.voluntario_id
      WHERE c.id = ?
    `, [id]);

    if (!cert[0]) return res.status(404).json({ erro: 'Certificado não encontrado.' });

    const caminho = path.resolve(__dirname, '..', '..', 'uploads', `certificado-${id}.pdf`);

    if (!fs.existsSync(caminho)) {
      return res.status(404).json({ erro: 'Arquivo PDF não encontrado.' });
    }

    // NOME BONITO: Atividade_NomeDoVoluntario.pdf
    const nomeEvento = cert[0].evento.replace(/\s+/g, '_');
    const nomeVoluntario = cert[0].nome.replace(/\s+/g, '_');
    const nomeDownload = `${nomeEvento}-${nomeVoluntario}.pdf`;

    res.download(caminho, nomeDownload);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao baixar certificado.' });
  }
}

// (Mantenha as outras funções se você já as tinha, como emitirCertificado (admin) e meusCertificados)
async function meusCertificados(req, res) {
  try {
    const [voluntario] = await db.query('SELECT id FROM voluntarios WHERE usuario_id = ?', [req.usuarioLogado.id]);
    if (!voluntario[0]) return res.status(404).json({ erro: 'Voluntário não encontrado.' });

    const [certificados] = await db.query(
      `SELECT id, evento, carga_horaria,
              DATE_FORMAT(data_inicio, '%Y-%m-%d') AS data_inicio,
              DATE_FORMAT(data_fim, '%Y-%m-%d') AS data_fim,
              codigo_validacao,
              DATE_FORMAT(data_emissao, '%Y-%m-%d') AS data_emissao
       FROM certificados WHERE voluntario_id = ? ORDER BY data_emissao DESC`,
      [voluntario[0].id]
    );
    res.json(certificados);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao buscar certificados.' });
  }
}

module.exports = {
  emitirPorAtividade,
  baixarCertificado,
  meusCertificados
};