import { createContext, useState, useContext, useEffect } from "react";
import { api } from "../Services/api";

const AuthContext = createContext({});

export function AuthProvider({ children }) {
  // Inicializa lendo do storage
  const [sessao, setSessao] = useState(() => {
    const guardada = sessionStorage.getItem("sessao");
    return guardada ? JSON.parse(guardada) : null;
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(false);
  }, []);

  async function entrar(usuario, senha) {
    const resposta = await api.post("/login", { usuario, senha });

    // Cria a nova sessão com o TIPO
    const novaSessao = {
      token: resposta.data.token,
      nome: resposta.data.nome,
      tipo: resposta.data.tipo,
    };

    // Salva no storage
    sessionStorage.setItem("sessao", JSON.stringify(novaSessao));

    // ATUALIZA O ESTADO DO REACT (Essencial para o AppLayout re-renderizar)
    setSessao(novaSessao);

    return resposta.data;
  }

  function sair() {
    sessionStorage.removeItem("sessao");
    setSessao(null);
  }

  if (loading) return null;

  return (
    <AuthContext.Provider
      value={{ sessao, entrar, sair, autenticado: !!sessao }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
