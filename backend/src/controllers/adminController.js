const db = require('../config/database');
const fs = require('fs');
const path = require('path');

// Lista todos os termos que precisam de atenção (Pendentes ou Em Processo)
async function listarTermos(req, res) {
  const [linhas] = await db.query(`
    SELECT t.id, t.status, t.data_envio, t.arquivo_assinado,
           u.id AS usuario_id, u.nome, u.usuario AS email
    FROM termos_voluntarios t
    JOIN usuarios u ON u.id = t.usuario_id
    WHERE t.status IN ('Pendente', 'Em Processo')
    ORDER BY t.data_envio ASC
  `);
  res.json(linhas);
}

// Aprova ou Reprova o termo
async function avaliarTermo(req, res) {
  const { id } = req.params; // ID do termo
  const { status, motivo } = req.body; // 'Aprovado' ou 'Reprovado'

  if (!['Aprovado', 'Reprovado'].includes(status)) {
    return res.status(400).json({ erro: 'Status inválido.' });
  }

  try {
    const [termo] = await db.query('SELECT * FROM termos_voluntarios WHERE id = ?', [id]);
    if (termo.length === 0) return res.status(404).json({ erro: 'Termo não encontrado.' });

    // Atualiza o termo
    await db.query(
      'UPDATE termos_voluntarios SET status = ?, data_aprovacao = NOW() WHERE id = ?',
      [status, id]
    );

    // Se aprovado, o usuário já está livre (o login já funciona)
    // Se reprovado, o usuário não consegue logar (o login vai barrar)

    res.json({ mensagem: `Termo ${status.toLowerCase()} com sucesso.` });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao avaliar o termo.' });
  }
}

// Baixar o arquivo do termo
async function baixarTermo(req, res) {
  const { id } = req.params;
  const [termo] = await db.query('SELECT arquivo_assinado FROM termos_voluntarios WHERE id = ?', [id]);

  if (!termo[0] || !termo[0].arquivo_assinado) {
    return res.status(404).json({ erro: 'Arquivo não encontrado.' });
  }

  const caminho = path.resolve(__dirname, '..', '..', 'uploads', termo[0].arquivo_assinado);

  if (!fs.existsSync(caminho)) {
    return res.status(404).json({ erro: 'Arquivo físico não encontrado.' });
  }

  res.download(caminho); // Força o download
}

module.exports = { listarTermos, avaliarTermo, baixarTermo };