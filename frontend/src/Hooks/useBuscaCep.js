import { useState } from 'react';

export function useBuscaCep() {
  const [buscandoCep, setBuscandoCep] = useState(false);

  const buscarCep = async (cep, setFormData) => {
    const cepLimpo = cep.replace(/\D/g, "");

    // Só busca se tiver os 8 dígitos
    if (cepLimpo.length !== 8) return;

    setBuscandoCep(true);
    try {
      const resposta = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
      const dados = await resposta.json();

      if (dados.erro) {
        alert("CEP não encontrado.");
        return;
      }

      // Atualiza o estado do formulário que for passado
      setFormData((atual) => ({
        ...atual,
        logradouro: dados.logradouro || "",
        bairro: dados.bairro || "",
        cidade: `${dados.localidade} / ${dados.uf}` || "",
      }));
    } catch (e) {
      alert("Erro ao buscar CEP na base dos Correios.");
    } finally {
      setBuscandoCep(false);
    }
  };

  return { buscarCep, buscandoCep };
}