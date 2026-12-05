const db = require('../config/database');

const CAMPOS = `id, nome, email, telefone, cpf, codigo_sereia, sexo, idade, estado_civil, status,
    DATE_FORMAT(data_nascimento, '%Y-%m-%d') AS data_nascimento,
    cep, logradouro, numero, complemento, bairro, cidade`;

async function listarPorUsuario(usuarioId) {
  const [linhas] = await db.query(
    `SELECT ${CAMPOS} FROM voluntarios WHERE usuario_id = ? ORDER BY id DESC`,
    [usuarioId]
  );
  return linhas;
}

// NOVO: Listar todos (para o Admin)
async function listarTodos() {
    // Busca TODOS os voluntários, sem filtrar por usuario_id
    const [linhas] = await db.query(
        `SELECT ${CAMPOS} FROM voluntarios ORDER BY id DESC`
    );
    return linhas;
}

async function buscarPorId(id) {
    const [linhas] = await db.query(
        `SELECT ${CAMPOS} FROM voluntarios WHERE id = ?`,
        [id]
    );
    return linhas[0] || null;
}

async function buscarPorIdEUsuario(id, usuarioId) {
  const [linhas] = await db.query(
    `SELECT ${CAMPOS} FROM voluntarios WHERE id = ? AND usuario_id = ?`,
    [id, usuarioId]
  );
  return linhas[0] || null;
}

async function existeCpfNoUsuario(cpf, usuarioId, ignorarId = null) {
  const sql = ignorarId
    ? 'SELECT id FROM voluntarios WHERE cpf = ? AND usuario_id = ? AND id <> ?'
    : 'SELECT id FROM voluntarios WHERE cpf = ? AND usuario_id = ?';
  const params = ignorarId ? [cpf, usuarioId, ignorarId] : [cpf, usuarioId];
  const [linhas] = await db.query(sql, params);
  return linhas.length > 0;
}

async function criar(dados) {
  const sql = `INSERT INTO voluntarios
        (usuario_id, nome, email, telefone, cpf, codigo_sereia, sexo, idade, estado_civil,
         data_nascimento, cep, logradouro, numero, complemento, bairro, cidade)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  const valores = [
    dados.usuario_id, dados.nome, dados.email, dados.telefone, dados.cpf, dados.codigo_sereia,
    dados.sexo, dados.idade, dados.estado_civil, dados.data_nascimento,
    dados.cep, dados.logradouro, dados.numero, dados.complemento,
    dados.bairro, dados.cidade
  ];
  const [resultado] = await db.query(sql, valores);
  return resultado.insertId;
}

async function atualizar(id, usuarioId, dados) {
  const sql = `UPDATE voluntarios SET nome=?, email=?, telefone=?, cpf=?, sexo=?, idade=?, estado_civil=?,
        data_nascimento=?, cep=?, logradouro=?, numero=?, complemento=?, bairro=?, cidade=?
        WHERE id=? AND usuario_id=?`;
  const valores = [
    dados.nome, dados.email, dados.telefone, dados.cpf, dados.sexo,
    dados.idade, dados.estado_civil, dados.data_nascimento, dados.cep,
    dados.logradouro, dados.numero, dados.complemento, dados.bairro,
    dados.cidade, id, usuarioId
  ];
  const [resultado] = await db.query(sql, valores);
  return resultado.affectedRows;
}

async function atualizarStatus(id, usuarioId, status) {
  const [resultado] = await db.query(
    'UPDATE voluntarios SET status = ? WHERE id = ? AND usuario_id = ?',
    [status, id, usuarioId]
  );
  return resultado.affectedRows;
}

async function excluir(id, usuarioId) {
  const [resultado] = await db.query(
    'DELETE FROM voluntarios WHERE id = ? AND usuario_id = ?',
    [id, usuarioId]
  );
  return resultado.affectedRows;
}

module.exports = {
  listarPorUsuario,
  listarTodos,
  buscarPorId,
  buscarPorIdEUsuario,
  existeCpfNoUsuario,
  criar,
  atualizar,
  atualizarStatus,
  excluir
};