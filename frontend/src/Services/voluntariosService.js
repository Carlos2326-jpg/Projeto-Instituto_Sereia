import { api } from "./api";

export const voluntarioService = {
  listar: async () => {
    const { data } = await api.get("/voluntarios");
    return data;
  },

  buscarPorId: async (id) => {
    const { data } = await api.get(`/voluntarios/${id}`);
    return data;
  },

  criar: async (dados) => {
    const { data } = await api.post("/voluntarios", dados);
    return data;
  },

  atualizar: async (id, dados) => {
    const { data } = await api.put(`/voluntarios/${id}`, dados);
    return data;
  },

  alterarStatus: async (id, status) => {
    const { data } = await api.patch(`/voluntarios/${id}/status`, { status });
    return data;
  },
};