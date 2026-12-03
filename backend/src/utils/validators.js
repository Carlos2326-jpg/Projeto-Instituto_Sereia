// Transforma texto vazio em NULL (para gravar no banco)
function vazioParaNulo(valor) {
  const texto = String(valor ?? '').trim();
  return texto === '' ? null : texto;
}

// Valida formato básico de e-mail
function emailValido(email) {
  if (!email) return true; // vazio é permitido (validar obrigatoriedade fora)
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Valida telefone (10 ou 11 dígitos)
function telefoneValido(telefone) {
  if (!telefone) return true;
  const nums = String(telefone).replace(/\D/g, '');
  return nums.length === 10 || nums.length === 11;
}

// Valida data no formato YYYY-MM-DD
function dataValida(data) {
  if (!data) return true;
  return /^\d{4}-\d{2}-\d{2}$/.test(data) && !isNaN(Date.parse(data));
}

module.exports = { vazioParaNulo, emailValido, telefoneValido, dataValida };