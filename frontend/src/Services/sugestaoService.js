import { api } from "./api";

export const sugestaoService = {
  enviar: async (dados) => {
    const { data } = await api.post("/sugestoes", dados);
    return data;
  },
  listar: async () => {
    const { data } = await api.get("/admin/sugestoes");
    return data;
  },
  avaliar: async (id, status) => {
    const { data } = await api.patch(`/admin/sugestoes/${id}`, { status });
    return data;
  },
};