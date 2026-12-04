const db = require('../config/database');

async function criar(nome, carga_horaria, data_inicio, data_fim, criado_por) {
  const [result] = await db.query(
    'INSERT INTO atividades (nome, carga_horaria, data_inicio, data_fim, criado_por) VALUES (?, ?, ?, ?, ?)',
    [nome, carga_horaria, data_inicio, data_fim, criado_por]
  );
  return result.insertId;
}

async function listarTodas() {
  const [linhas] = await db.query('SELECT * FROM atividades ORDER BY data_inicio DESC');
  return linhas;
}

async function vincularVoluntarios(atividadeId, voluntarioIds) {
  if (!voluntarioIds || voluntarioIds.length === 0) return;
  
  // Em vez de VALUES ?, fazemos um loop seguro de INSERTs
  for (const volId of voluntarioIds) {
    await db.query(
      'INSERT INTO voluntarios_atividades (voluntario_id, atividade_id) VALUES (?, ?)',
      [volId, atividadeId]
    );
  }
}

async function listarPorVoluntario(usuarioId) {
  const [linhas] = await db.query(`
    SELECT a.id, a.nome, a.carga_horaria, a.data_inicio, a.data_fim, va.certificado_emitido
    FROM atividades a
    JOIN voluntarios_atividades va ON va.atividade_id = a.id
    JOIN voluntarios v ON v.id = va.voluntario_id
    WHERE v.usuario_id = ?  -- Aqui ele filtra pelo ID do usuário logado (Maria)
    ORDER BY a.data_inicio DESC
  `, [usuarioId]);
  return linhas;
}

async function marcarCertificadoEmitido(voluntarioId, atividadeId) {
  await db.query(
    'UPDATE voluntarios_atividades SET certificado_emitido = TRUE WHERE voluntario_id = ? AND atividade_id = ?',
    [voluntarioId, atividadeId]
  );
}

module.exports = { criar, listarTodas, vincularVoluntarios, listarPorVoluntario, marcarCertificadoEmitido };