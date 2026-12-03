// Handler central de erros: evita vazar stack/detalhes pro cliente
function errorHandler(erro, req, res, next) {
  console.error('❌ Erro não tratado:', erro);

  // Erros de validação de JSON do Express
  if (erro.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON inválido no corpo da requisição.' });
  }

  // Erros do MySQL
  if (erro.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ erro: 'Registro duplicado.' });
  }
  if (erro.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(409).json({ erro: 'Este registro está sendo usado e não pode ser excluído.' });
  }

  // Fallback
  res.status(500).json({ erro: 'Erro interno no servidor.' });
}

// Wrapper para rotas async — captura rejeições e joga no errorHandler
function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

module.exports = { errorHandler, asyncHandler };