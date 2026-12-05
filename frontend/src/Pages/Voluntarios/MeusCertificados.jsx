import { useState, useEffect } from "react";
import { AppLayout } from "../../Components/layout/AppLayout";
import { Download, Award } from "lucide-react";
import { voluntarioService } from "../../Services/voluntariosService";
import { formatarData } from "../../Utils/formatadores";
import { useAuth } from "../../Controllers/AuthContext";

export default function MeusCertificados() {
  const { sessao } = useAuth();
  const [certificados, setCertificados] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [baixandoId, setBaixandoId] = useState(null);

  useEffect(() => {
    carregarCertificados();
  }, []);

  async function carregarCertificados() {
    try {
      const dados = await voluntarioService.meusCertificados();
      setCertificados(dados);
    } catch (erro) {
      alert("Erro ao carregar certificados.");
    } finally {
      setCarregando(false);
    }
  }

  async function handleBaixar(certificado) {
    try {
      const blob = await voluntarioService.baixarCertificado(certificado.id);
      
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement("a");
      link.href = url;
      
      // Pega o nome do voluntário logado e troca os espaços por underline
      const nomeEvento = certificado.evento.replace(/\s+/g, '_');
      const nomeVoluntario = sessao?.nome 
        ? sessao.nome.trim().replace(/\s+/g, '_') 
        : "Voluntario";
        
      link.setAttribute("download", `${nomeEvento}-${nomeVoluntario}.pdf`);
      
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (erro) {
      alert("Erro ao baixar o certificado. Tente novamente.");
    }
  }

  return (
    <AppLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Meus Certificados</h1>
          <p className="page-subtitle">
            Certificados de participação em eventos.
          </p>
        </div>
      </div>

      {carregando ? (
        <p>Carregando...</p>
      ) : certificados.length === 0 ? (
        <div
          className="info-card"
          style={{ textAlign: "center", padding: "40px" }}
        >
          <p style={{ color: "var(--color-text-muted)" }}>
            Você ainda não possui certificados emitidos.
          </p>
        </div>
      ) : (
        <div style={{ display: "grid", gap: "16px" }}>
          {certificados.map((c) => (
            <div
              key={c.id}
              className="info-card"
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "16px",
              }}
            >
              <div
                style={{ display: "flex", alignItems: "center", gap: "16px" }}
              >
                <Award size={32} color="var(--color-primary)" />
                <div>
                  <p
                    style={{ fontWeight: 600, color: "var(--color-text-main)" }}
                  >
                    {c.evento}
                  </p>
                  <p
                    style={{
                      fontSize: "0.875rem",
                      color: "var(--color-text-muted)",
                    }}
                  >
                    {c.carga_horaria}h • {formatarData(c.data_inicio)} a{" "}
                    {formatarData(c.data_fim)} • Emitido em{" "}
                    {formatarData(c.data_emissao)}
                  </p>
                  <p
                    style={{
                      fontSize: "0.75rem",
                      color: "var(--color-text-muted)",
                    }}
                  >
                    Código: {c.codigo_validacao}
                  </p>
                </div>
              </div>

              <button
                onClick={() => handleBaixar(c)}
                disabled={baixandoId === c.id}
                className="btn btn-outline"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  whiteSpace: "nowrap",
                }}
              >
                <Download size={18} />{" "}
                {baixandoId === c.id ? "Baixando..." : "Baixar"}
              </button>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
