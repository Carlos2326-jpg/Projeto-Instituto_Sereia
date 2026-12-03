// Transforma 1 em VOL-0001
export function formatarCodigo(id, prefixo) {
  if (!id) return '';
  return `${prefixo}-${String(id).padStart(4, '0')}`;
}

// Esconde o CPF na visualização (LGPD)
export function formatarCpf(cpf) {
  if (!cpf) return 'Não informado';
  return '***.***.***-**';
}

// Junta os pedaços do endereço em uma linha só
export function formatarEndereco(obj) {
  const partes = [];
  if (obj.logradouro) partes.push(`${obj.logradouro}${obj.numero ? `, ${obj.numero}` : ''}`);
  if (obj.bairro) partes.push(obj.bairro);
  if (obj.cidade) partes.push(obj.cidade);

  if (partes.length === 0) return 'Não informado';
  return partes.join(' — ');
}

// Formata data YYYY-MM-DD para DD/MM/YYYY
export function formatarData(dataString) {
  if (!dataString) return '';
  const [ano, mes, dia] = dataString.split('-');
  return `${dia}/${mes}/${ano}`;
}

// MÁSCARA PROGRESSIVA: 123 → 123.4 → 123.45.6 → 123.45.678-90 (até 11 dígitos)
export function mascararCpf(valor) {
  if (!valor) return '';

  // Remove tudo o que não for número
  let apenasNumeros = String(valor).replace(/\D/g, '');

  // Limita a 11 dígitos
  apenasNumeros = apenasNumeros.slice(0, 11);

  // Aplica a máscara progressivamente conforme digita
  if (apenasNumeros.length === 0) return '';
  if (apenasNumeros.length <= 3) return apenasNumeros;
  if (apenasNumeros.length <= 6) {
    return `${apenasNumeros.slice(0, 3)}.${apenasNumeros.slice(3)}`;
  }
  if (apenasNumeros.length <= 9) {
    return `${apenasNumeros.slice(0, 3)}.${apenasNumeros.slice(3, 6)}.${apenasNumeros.slice(6)}`;
  }
  return `${apenasNumeros.slice(0, 3)}.${apenasNumeros.slice(3, 6)}.${apenasNumeros.slice(6, 9)}-${apenasNumeros.slice(9)}`;
}

// Remove tudo que não for dígito (útil antes de enviar ao backend)
export function limparCpf(cpf) {
  return String(cpf || '').replace(/\D/g, '');
}

export function mascararTelefone(valor) {
  if (!valor) return '';
  let apenasNumeros = String(valor).replace(/\D/g, '');
  apenasNumeros = apenasNumeros.slice(0, 11);

  if (apenasNumeros.length === 0) return '';
  if (apenasNumeros.length <= 2) return `(${apenasNumeros}`;
  if (apenasNumeros.length <= 6) return `(${apenasNumeros.slice(0, 2)}) ${apenasNumeros.slice(2)}`;
  if (apenasNumeros.length <= 10) return `(${apenasNumeros.slice(0, 2)}) ${apenasNumeros.slice(2, 6)}-${apenasNumeros.slice(6)}`;
  return `(${apenasNumeros.slice(0, 2)}) ${apenasNumeros.slice(2, 7)}-${apenasNumeros.slice(7)}`;
}

export function mascararCep(valor) {
  if (!valor) return '';
  let apenasNumeros = String(valor).replace(/\D/g, '');
  apenasNumeros = apenasNumeros.slice(0, 8);

  if (apenasNumeros.length <= 5) return apenasNumeros;
  return `${apenasNumeros.slice(0, 5)}-${apenasNumeros.slice(5)}`;
}