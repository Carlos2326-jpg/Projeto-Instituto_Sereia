const MAX_TENTATIVAS = 5;
const BLOQUEIO_MS = 15 * 60 * 1000; // 15 minutos

// Estado em memória (por chave: IP ou id do usuário)
const tentativas = {};

function estaBloqueado(chave) {
  const t = tentativas[chave];
  if (!t) return false;
  if (t.bloqueadoAte && t.bloqueadoAte > Date.now()) return true;
  if (t.bloqueadoAte && t.bloqueadoAte <= Date.now()) delete tentativas[chave];
  return false;
}

function registrarErro(chave) {
  const t = tentativas[chave] || { erros: 0 };
  t.erros += 1;
  if (t.erros >= MAX_TENTATIVAS) {
    t.bloqueadoAte = Date.now() + BLOQUEIO_MS;
  }
  tentativas[chave] = t;
}

function limparTentativas(chave) {
  delete tentativas[chave];
}

module.exports = { estaBloqueado, registrarErro, limparTentativas };