// Estado inicial padrão para formulário de pessoa (voluntário ou assistido)
export function estadoInicialPessoa() {
  return {
    nome: '',
    cpf: '',
    data_nascimento: '',
    email: '',
    telefone: '',
    cep: '',
    logradouro: '',
    numero: '',
    complemento: '',
    bairro: '',
    cidade: '',
  };
}

// Normaliza dados vindos do backend: troca null/undefined por string vazia
// (evita warning de controlled → uncontrolled nos inputs)
export function limparNulos(dados) {
  if (!dados) return estadoInicialPessoa();
  return Object.fromEntries(
    Object.entries(dados).map(([k, v]) => [k, v ?? ''])
  );
}