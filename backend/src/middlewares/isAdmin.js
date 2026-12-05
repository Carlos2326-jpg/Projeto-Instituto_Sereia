const db = require('../config/database');

async function isAdmin(req, res, next) {
  try {
    const [linhas] = await db.query('SELECT tipo FROM usuarios WHERE id = ?', [req.usuarioLogado.id]);

    if (!linhas[0] || linhas[0].tipo !== 'admin') {
      return res.status(403).json({ erro: 'Acesso restrito a administradores.' });
    }
    next();
  } catch (erro) {
    console.error("Erro no middleware isAdmin:", erro);
    res.status(500).json({ erro: 'Erro interno de permissão.' });
  }
}

module.exports = { isAdmin };