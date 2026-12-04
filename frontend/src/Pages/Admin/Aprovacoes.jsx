import { useState, useEffect } from "react";
import { AppLayout } from "../../Components/layout/AppLayout";
import { Button } from "../../Components/ui/Button";
import { Badge } from "../../Components/ui/Badge";
import { Download, CheckCircle, XCircle } from "lucide-react";
import { adminService } from "../../Services/adminService";
import "../../Assets/Styles/Pages/Admin/Aprovacoes.css";

export default function Aprovacoes() {
  const [termos, setTermos] = useState([]);
  const [carregando, setCarregando] = useState(true);

  async function carregarTermos() {
    try {
      setCarregando(true);
      const dados = await adminService.listarTermos();
      setTermos(dados);
    } catch (erro) {
      alert("Erro ao carregar termos pendentes.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarTermos();
  }, []);

  async function handleAvaliar(id, status) {
    if (!window.confirm(`Tem certeza que deseja marcar como ${status}?`))
      return;
    try {
      await adminService.avaliarTermo(id, status);
      alert(`Termo ${status} com sucesso!`);
      carregarTermos(); // Recarrega a lista
    } catch (erro) {
      alert(erro.response?.data?.erro || "Erro ao avaliar.");
    }
  }

  return (
    <AppLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Aprovação de Voluntários</h1>
          <p className="page-subtitle">Analise os termos de adesão enviados.</p>
        </div>
      </div>

      {carregando ? (
        <p>Carregando...</p>
      ) : termos.length === 0 ? (
        <div
          className="info-card"
          style={{ textAlign: "center", padding: "40px" }}
        >
          <p style={{ color: "var(--color-text-muted)" }}>
            Nenhum termo pendente de análise.
          </p>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>E-mail (Login)</th>
                <th>Data de Envio</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {termos.map((termo) => (
                <tr key={termo.id}>
                  <td style={{ fontWeight: 500 }}>{termo.nome}</td>
                  <td>{termo.email}</td>
                  <td>
                    {new Date(termo.data_envio).toLocaleDateString("pt-BR")}
                  </td>
                  <td>
                    <Badge status={termo.status}>{termo.status}</Badge>
                  </td>
                  <td>
                    <div
                      style={{
                        display: "flex",
                        gap: "8px",
                        alignItems: "center",
                      }}
                    >
                      <a
                        href={adminService.getUrlDownload(termo.id)}
                        target="_blank"
                        rel="noreferrer"
                        className="action-link"
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        <Download size={14} /> Termo
                      </a>

                      <button
                        onClick={() => handleAvaliar(termo.id, "Aprovado")}
                        className="action-link"
                        style={{
                          color: "var(--color-success-text)",
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                        }}
                      >
                        <CheckCircle size={14} /> Aprovar
                      </button>

                      <button
                        onClick={() => handleAvaliar(termo.id, "Reprovado")}
                        className="action-link danger"
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                        }}
                      >
                        <XCircle size={14} /> Reprovar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AppLayout>
  );
}
