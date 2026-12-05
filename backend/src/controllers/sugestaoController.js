const db = require('../config/database');

// Rota Pública: Qualquer pessoa pode enviar
async function criarSugestao(req, res) {
  const { nome_sugestor, email_sugestor, telefone_sugestor, titulo_evento, descricao } = req.body;

  if (!nome_sugestor || !email_sugestor || !titulo_evento || !descricao) {
    return res.status(400).json({ erro: 'Nome, e-mail, título e descrição são obrigatórios.' });
  }

  try {
    await db.query(
      `INSERT INTO sugestoes_eventos 
       (nome_sugestor, email_sugestor, telefone_sugestor, titulo_evento, descricao) 
       VALUES (?, ?, ?, ?, ?)`,
      [nome_sugestor, email_sugestor, telefone_sugestor || null, titulo_evento, descricao]
    );
    res.status(201).json({ mensagem: 'Sugestão enviada com sucesso! O Instituto agradece.' });
  } catch (erro) {
    console.error("Erro ao criar sugestão:", erro);
    res.status(500).json({ erro: 'Erro ao enviar sugestão.' });
  }
}

// Rota Admin: Listar todas
async function listarSugestoes(req, res) {
  try {
    const [linhas] = await db.query('SELECT * FROM sugestoes_eventos ORDER BY data_sugestao DESC');
    res.json(linhas);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao listar sugestões.' });
  }
}

// Rota Admin: Mudar status (Aprovado/Recusado)
async function avaliarSugestao(req, res) {
  const { id } = req.params;
  const { status } = req.body;

  if (!['Aprovado', 'Recusado'].includes(status)) {
    return res.status(400).json({ erro: 'Status inválido.' });
  }

  try {
    await db.query('UPDATE sugestoes_eventos SET status = ? WHERE id = ?', [status, id]);
    res.json({ mensagem: `Sugestão marcada como ${status}.` });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao avaliar sugestão.' });
  }
}

module.exports = { criarSugestao, listarSugestoes, avaliarSugestao };