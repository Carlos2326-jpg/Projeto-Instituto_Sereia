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

  meusCertificados: async () => {
    const { data } = await api.get("/voluntarios/meus-certificados");
    return data;
  },

  baixarCertificado: async (id) => {
    const response = await api.get(`/voluntarios/meus-certificados/${id}/download`, {
      responseType: 'blob',
    });
    return response.data;
  },

  getUrlDownloadCertificado: (id) =>
    `http://localhost:3001/voluntarios/meus-certificados/${id}/download`,
};