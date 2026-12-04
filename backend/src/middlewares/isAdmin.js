const db = require('../config/database');

async function isAdmin(req, res, next) {
  // req.usuarioLogado vem do middleware autenticar
  const [linhas] = await db.query('SELECT tipo FROM usuarios WHERE id = ?', [req.usuarioLogado.id]);

  if (!linhas[0] || linhas[0].tipo !== 'admin') {
    return res.status(403).json({ erro: 'Acesso restrito a administradores.' });
  }
  next();
}

module.exports = { isAdmin };