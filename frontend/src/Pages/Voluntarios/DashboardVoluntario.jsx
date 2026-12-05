import { useState, useEffect } from "react";
import { AppLayout } from "../../Components/layout/AppLayout";
import { Award, Calendar, Download } from "lucide-react";
import { useAuth } from "../../Controllers/AuthContext";
import { api } from "../../Services/api";
import { formatarData } from "../../Utils/formatadores";

export default function DashboardVoluntario() {
  const { sessao } = useAuth();
  const [atividades, setAtividades] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    api.get("/voluntarios/minhas-atividades")
      .then(res => setAtividades(res.data))
      .catch(console.error)
      .finally(() => setCarregando(false));
  }, []);

  async function emitirCertificado(atividadeId) {
    try {
      const res = await api.post(`/voluntarios/emitir-certificado/${atividadeId}`);
      // Abre o PDF em nova aba
      window.open(`http://localhost:3001${res.data.arquivoUrl}`, "_blank");
      // Atualiza a lista para marcar como emitido
      setAtividades(atividades.map(a => a.id === atividadeId ? { ...a, certificado_emitido: true } : a));
    } catch (err) {
      alert(err.response?.data?.erro || "Erro ao emitir certificado.");
    }
  }

  return (
    <AppLayout>
      <h1 className="page-title">Olá, {sessao?.nome.split(" ")[0]}!</h1>
      <p className="page-subtitle" style={{ marginBottom: "32px" }}>Aqui estão suas ações comunitárias.</p>

      <div className="info-card">
        <h3><Calendar size={20} /> Minhas Atividades</h3>
        
        {carregando ? <p>Carregando...</p> : atividades.length === 0 ? (
          <p>Você ainda não participou de nenhuma atividade.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginTop: "16px" }}>
            {atividades.map(a => (
              <div key={a.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--color-border)", paddingBottom: "16px" }}>
                <div>
                  <p style={{ fontWeight: 500 }}>{a.nome}</p>
                  <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
                    {a.carga_horaria} horas • {formatarData(a.data_realizacao)}
                  </p>
                </div>
                
                {a.certificado_emitido ? (
                  <span style={{ color: "var(--color-success-text)", fontSize: "0.875rem", fontWeight: "bold" }}>✓ Emitido</span>
                ) : (
                  <button onClick={() => emitirCertificado(a.id)} className="btn btn-primary" style={{ padding: "8px 16px", fontSize: "0.875rem" }}>
                    <Award size={16} /> Emitir Certificado
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}