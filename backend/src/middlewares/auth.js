const { verificarToken } = require('../utils/jwt');

// Porteiro: só deixa passar quem enviar uma chave de acesso válida
function autenticar(req, res, next) {
  const cabecalho = req.headers.authorization || '';
  const token = cabecalho.startsWith('Bearer ') ? cabecalho.slice(7) : '';

  if (!token) {
    return res.status(401).json({ erro: 'Acesso negado. Faça login.' });
  }

  try {
    req.usuarioLogado = verificarToken(token); // { id, usuario }
    next();
  } catch (erro) {
    return res.status(401).json({ erro: 'Sessão expirada. Faça login de novo.' });
  }
}

module.exports = { autenticar };