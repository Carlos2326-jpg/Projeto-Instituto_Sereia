import { api } from "./api";

export const assistidoService = {
  listar: async () => {
    const { data } = await api.get("/assistidos");
    return data;
  },

  buscarPorId: async (id) => {
    const { data } = await api.get(`/assistidos/${id}`);
    return data;
  },

  criar: async (dados) => {
    const { data } = await api.post("/assistidos", dados);
    return data;
  },

  atualizar: async (id, dados) => {
    const { data } = await api.put(`/assistidos/${id}`, dados);
    return data;
  },

  alterarStatus: async (id, status) => {
    const { data } = await api.patch(`/assistidos/${id}/status`, { status });
    return data;
  },
};