const db = require('../config/database');

const CAMPOS = `id, nome, cpf, DATE_FORMAT(data_nascimento, '%Y-%m-%d') AS data_nascimento,
    email, telefone, cep, logradouro, numero, complemento, bairro, cidade, status`;

async function listarPorUsuario(usuarioId) {
  const [linhas] = await db.query(
    `SELECT ${CAMPOS} FROM assistidos WHERE usuario_id = ? ORDER BY id DESC`,
    [usuarioId]
  );
  return linhas;
}

async function buscarPorIdEUsuario(id, usuarioId) {
  const [linhas] = await db.query(
    `SELECT ${CAMPOS} FROM assistidos WHERE id = ? AND usuario_id = ?`,
    [id, usuarioId]
  );
  return linhas[0] || null;
}

async function criar(dados) {
  const sql = `INSERT INTO assistidos
        (usuario_id, nome, cpf, data_nascimento, email, telefone, cep, logradouro, numero, complemento, bairro, cidade)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  const valores = [
    dados.usuario_id, dados.nome, dados.cpf, dados.data_nascimento,
    dados.email, dados.telefone, dados.cep, dados.logradouro,
    dados.numero, dados.complemento, dados.bairro, dados.cidade
  ];
  const [resultado] = await db.query(sql, valores);
  return resultado.insertId;
}

async function atualizar(id, usuarioId, dados) {
  const sql = `UPDATE assistidos SET nome=?, cpf=?, data_nascimento=?, email=?, telefone=?,
        cep=?, logradouro=?, numero=?, complemento=?, bairro=?, cidade=?
        WHERE id=? AND usuario_id=?`;
  const valores = [
    dados.nome, dados.cpf, dados.data_nascimento, dados.email, dados.telefone,
    dados.cep, dados.logradouro, dados.numero, dados.complemento,
    dados.bairro, dados.cidade, id, usuarioId
  ];
  const [resultado] = await db.query(sql, valores);
  return resultado.affectedRows;
}

async function atualizarStatus(id, usuarioId, status) {
  const [resultado] = await db.query(
    'UPDATE assistidos SET status = ? WHERE id = ? AND usuario_id = ?',
    [status, id, usuarioId]
  );
  return resultado.affectedRows;
}

async function excluir(id, usuarioId) {
  const [resultado] = await db.query(
    'DELETE FROM assistidos WHERE id = ? AND usuario_id = ?',
    [id, usuarioId]
  );
  return resultado.affectedRows;
}

module.exports = {
  listarPorUsuario,
  buscarPorIdEUsuario,
  criar,
  atualizar,
  atualizarStatus,
  excluir
};