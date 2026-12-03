const jwt = require('jsonwebtoken');
require('dotenv').config();

const SEGREDO = process.env.JWT_SECRET;
const EXPIRACAO = process.env.JWT_EXPIRES_IN || '8h';

if (!SEGREDO) {
  throw new Error('JWT_SECRET não definido no .env');
}

function assinarToken(payload) {
  return jwt.sign(payload, SEGREDO, { expiresIn: EXPIRACAO });
}

function verificarToken(token) {
  return jwt.verify(token, SEGREDO);
}

module.exports = { assinarToken, verificarToken };