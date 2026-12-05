import { api } from "./api";

export const adminService = {
  listarTermos: async () => {
    const { data } = await api.get("/admin/termos");
    return data;
  },

  avaliarTermo: async (id, status) => {
    const { data } = await api.patch(`/admin/termos/${id}`, { status });
    return data;
  },

  baixarTermo: async (id) => {
    const response = await api.get(`/admin/termos/${id}/download`, {
      responseType: 'blob', // Diz ao Axios para tratar como arquivo binário
    });
    return response.data;
  },

  emitirCertificado: async (voluntarioId, dados) => {
    const { data } = await api.post(`/admin/certificados/voluntarios/${voluntarioId}`, dados);
    return data;
  },

  getUrlDownloadCertificado: (certificadoId) => {
    return `http://localhost:3001/admin/certificados/${certificadoId}/download`;
  },

  baixarTermoVoluntario: async (id) => {
    const response = await api.get(`/admin/voluntarios/${id}/termo`, {
      responseType: 'blob',
    });
    return response.data;
  },
};