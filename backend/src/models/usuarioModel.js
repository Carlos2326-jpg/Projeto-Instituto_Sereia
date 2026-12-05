const db = require('../config/database');

async function listar() {
  const [linhas] = await db.query('SELECT id, nome, usuario FROM usuarios ORDER BY nome');
  return linhas;
}

async function buscarPorUsuario(usuario) {
    const [linhas] = await db.query(
        'SELECT id, nome, usuario, senha_hash, tipo FROM usuarios WHERE usuario = ?',
        [usuario]
    );
    return linhas[0] || null;
}

async function buscarPorId(id) {
    const [linhas] = await db.query(
        'SELECT id, nome, usuario, senha_hash, tipo FROM usuarios WHERE id = ?',
        [id]
    );
    return linhas[0] || null;
}

async function criar({ nome, usuario, senhaHash }) {
  const [resultado] = await db.query(
    'INSERT INTO usuarios (nome, usuario, senha_hash) VALUES (?, ?, ?)',
    [nome, usuario, senhaHash]
  );
  return resultado.insertId;
}

async function atualizarSenha(id, senhaHash) {
  await db.query('UPDATE usuarios SET senha_hash = ? WHERE id = ?', [senhaHash, id]);
}

async function contar() {
  const [linhas] = await db.query('SELECT COUNT(*) AS total FROM usuarios');
  return linhas[0].total;
}

async function excluir(id) {
  const [resultado] = await db.query('DELETE FROM usuarios WHERE id = ?', [id]);
  return resultado.affectedRows;
}

module.exports = {
  listar,
  buscarPorUsuario,
  buscarPorId,
  criar,
  atualizarSenha,
  contar,
  excluir
};