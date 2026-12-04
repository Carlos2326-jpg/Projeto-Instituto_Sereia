import { useState, useEffect } from "react";
import { AppLayout } from "../../Components/layout/AppLayout";
import { Badge } from "../../Components/ui/Badge";
import { Download, CheckCircle, XCircle } from "lucide-react";
import { adminService } from "../../Services/adminService";
import "../../Assets/Styles/Pages/Admin/Aprovacoes.css";

export default function Aprovacoes() {
  const [termos, setTermos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [baixandoId, setBaixandoId] = useState(null); // Controla o loading do botão de download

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
    const acao = status === "Aprovado" ? "aprovar" : "reprovar";
    if (!window.confirm(`Tem certeza que deseja ${acao} este termo?`)) return;

    try {
      await adminService.avaliarTermo(id, status);
      alert(`Termo ${status.toLowerCase()} com sucesso!`);
      carregarTermos(); // Recarrega a lista para remover o item avaliado
    } catch (erro) {
      alert(erro.response?.data?.erro || "Erro ao avaliar o termo.");
    }
  }

  async function handleDownload(id) {
    try {
      setBaixandoId(id);
      const blob = await adminService.baixarTermo(id);

      // Cria um link temporário no navegador para forçar o download do arquivo
      const url = window.URL.createObjectURL(
        new Blob([blob], { type: "application/pdf" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `termo-voluntario-${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);

      // Limpa a memória do navegador
      window.URL.revokeObjectURL(url);
    } catch (erro) {
      alert(
        "Erro ao baixar o termo. Verifique se o arquivo ainda existe no servidor.",
      );
    } finally {
      setBaixandoId(null);
    }
  }

  return (
    <AppLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Aprovação de Voluntários</h1>
          <p className="page-subtitle">
            Analise os termos de adesão enviados e libere o acesso.
          </p>
        </div>
      </div>

      {carregando ? (
        <div
          style={{
            padding: "24px",
            textAlign: "center",
            color: "var(--color-text-muted)",
          }}
        >
          Carregando termos...
        </div>
      ) : termos.length === 0 ? (
        <div
          className="info-card"
          style={{ textAlign: "center", padding: "40px" }}
        >
          <p style={{ color: "var(--color-text-muted)" }}>
            Nenhum termo pendente de análise no momento.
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
                <th style={{ textAlign: "right" }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {termos.map((termo) => (
                <tr key={termo.id}>
                  <td
                    style={{ fontWeight: 500, color: "var(--color-text-main)" }}
                  >
                    {termo.nome}
                  </td>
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
                        gap: "16px",
                        alignItems: "center",
                        justifyContent: "flex-end",
                      }}
                    >
                      <button
                        onClick={() => handleDownload(termo.id)}
                        disabled={baixandoId === termo.id}
                        className="action-link"
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          fontSize: "0.75rem",
                          fontWeight: 500,
                          color: "var(--color-primary)",
                          opacity: baixandoId === termo.id ? 0.5 : 1,
                        }}
                      >
                        <Download size={14} />
                        {baixandoId === termo.id
                          ? "Baixando..."
                          : "Baixar Termo"}
                      </button>

                      <button
                        onClick={() => handleAvaliar(termo.id, "Aprovado")}
                        className="action-link"
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          fontSize: "0.75rem",
                          fontWeight: 500,
                          color: "var(--color-success-text)",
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
                          fontSize: "0.75rem",
                          fontWeight: 500,
                          color: "var(--color-danger-text)",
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
