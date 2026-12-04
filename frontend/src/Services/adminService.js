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
  getUrlDownload: (id) => {
    // Retorna a URL do backend (para usar em <a href>)
    return `http://localhost:3001/admin/termos/${id}/download`;
  },
};