// Confere se o CPF é válido: 11 números e os dois dígitos verificadores corretos
function cpfValido(cpf) {
  if (!/^\d{11}$/.test(cpf)) return false;
  if (/^(\d)\1{10}$/.test(cpf)) return false;

  let soma = 0;
  for (let i = 0; i < 9; i++) soma += Number(cpf[i]) * (10 - i);
  let resto = soma % 11;
  const digito1 = resto < 2 ? 0 : 11 - resto;
  if (digito1 !== Number(cpf[9])) return false;

  soma = 0;
  for (let i = 0; i < 10; i++) soma += Number(cpf[i]) * (11 - i);
  resto = soma % 11;
  const digito2 = resto < 2 ? 0 : 11 - resto;
  return digito2 === Number(cpf[10]);
}

// Deixa só os números do CPF (tira pontos e traço)
function limparCpf(cpf) {
  return String(cpf || '').replace(/\D/g, '');
}

function formatarCpf(cpf) {
  if (!cpf) return 'Não informado';
  const cpfLimpo = String(cpf).padStart(11, '0'); // Garante 11 dígitos
  return `***.${cpfLimpo.slice(3, 6)}.${cpfLimpo.slice(6, 9)}-**`;
}

function gerarIdentificadorSereia(cpf, tipo = 'voluntario') {
  // Remove formatação do CPF
  const cpfLimpo = String(cpf).replace(/\D/g, '');

  if (cpfLimpo.length !== 11) return null; // Proteção

  // 1. CGIS: Primeiros 9 dígitos
  const cgis = cpfLimpo.substring(0, 9);

  // 2. CODNIP: Do 6º ao 8º dígito (índices 5, 6 e 7 do array) + Código
  const codigoTipo = tipo === 'voluntario' ? '1002' : '1013'; // Se não for voluntário, é assistido
  const codnip = cpfLimpo.substring(5, 8) + codigoTipo;

  // 3. Identificador Final
  return `${cgis}-${codnip}`;
}

module.exports = { cpfValido, limparCpf, formatarCpf, gerarIdentificadorSereia };