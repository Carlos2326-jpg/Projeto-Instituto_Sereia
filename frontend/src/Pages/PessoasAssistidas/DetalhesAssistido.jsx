import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, AlertTriangle } from "lucide-react";
import { AppLayout } from "../../Components/layout/AppLayout";
import { Button } from "../../Components/ui/Button";
import { Badge } from "../../Components/ui/Badge";
import { assistidoService } from "../../Services/assistidosService";
import {
  formatarCodigo,
  formatarCpf,
  formatarEndereco,
  formatarData,
} from "../../Utils/formatadores";
import "../../Assets/Styles/Pages/Voluntarios/DetalhesVoluntario.css";

export default function DetalhesAssistido() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [assistido, setAssistido] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    carregarAssistido();
  }, [id]);

  async function carregarAssistido() {
    try {
      const dados = await assistidoService.buscarPorId(id);
      setAssistido(dados);
    } catch (erro) {
      alert("Erro ao carregar os dados.");
      navigate("/assistidos");
    } finally {
      setCarregando(false);
    }
  }

  async function alternarStatus() {
    const novoStatus = assistido.status === "Ativo" ? "Inativo" : "Ativo";
    try {
      await assistidoService.alterarStatus(id, novoStatus);
      setAssistido({ ...assistido, status: novoStatus });
    } catch (erro) {
      alert("Erro ao alterar status.");
    }
  }

  async function marcarComoFalecido() {
    const confirmar = window.confirm(
      "⚠️ ATENÇÃO: Esta ação é IRREVERSÍVEL.\n\nO cadastro será bloqueado permanentemente e os dados não poderão ser editados. Confirma?",
    );
    if (!confirmar) return;

    try {
      await assistidoService.alterarStatus(id, "Falecido");
      setAssistido({ ...assistido, status: "Falecido" });
    } catch (erro) {
      alert(erro.response?.data?.erro || "Erro ao alterar status.");
    }
  }

  if (carregando)
    return (
      <AppLayout>
        <p style={{ padding: "24px" }}>Carregando...</p>
      </AppLayout>
    );
  if (!assistido)
    return (
      <AppLayout>
        <p style={{ padding: "24px" }}>Pessoa não encontrada.</p>
      </AppLayout>
    );

  return (
    <AppLayout>
      <div className="profile-container">
        <div
          className="back-link"
          onClick={() => navigate("/assistidos")}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            color: "var(--color-primary)",
            marginBottom: "24px",
            cursor: "pointer",
          }}
        >
          <ArrowLeft size={18} /> Voltar para pessoas assistidas
        </div>

        <h1 className="page-title">{assistido.nome}</h1>
        <p className="page-subtitle" style={{ marginBottom: "24px" }}>
          Informações, vínculos e histórico em um só lugar.
        </p>

        <div className="info-card">
          <h3>Dados cadastrais</h3>
          <div className="info-grid">
            <div className="info-item">
              <label>Código</label>
              <p style={{ fontFamily: "monospace", fontSize: "0.875rem" }}>
                {assistido.codigo_sereia || formatarCodigo(assistido.id, "PAS")}
              </p>
            </div>
            <div className="info-item">
              <label>Status</label>
              <div style={{ marginTop: "4px" }}>
                <Badge status={assistido.status}>{assistido.status}</Badge>
              </div>
            </div>
            <div className="info-item">
              <label>Nome completo</label>
              <p>{assistido.nome}</p>
            </div>
            <div className="info-item">
              <label>CPF</label>
              <p>{formatarCpf(assistido.cpf)}</p>
            </div>
            <div className="info-item">
              <label>Data de nascimento</label>
              <p>
                {formatarData(assistido.data_nascimento) || "Não informada"}
              </p>
            </div>
            <div className="info-item">
              <label>E-mail</label>
              <p>{assistido.email || "Não informado"}</p>
            </div>
            <div className="info-item">
              <label>Telefone</label>
              <p>{assistido.telefone || "Não informado"}</p>
            </div>
            <div className="info-item">
              <label>Endereço</label>
              <p>{formatarEndereco(assistido)}</p>
            </div>
          </div>
        </div>

        <div
          className="action-buttons"
          style={{
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            {assistido.status !== "Falecido" && (
              <>
                <Button
                  variant="primary"
                  onClick={() => navigate(`/assistidos/${assistido.id}/editar`)}
                >
                  Editar cadastro
                </Button>
                <Button variant="outline" onClick={alternarStatus}>
                  {assistido.status === "Ativo"
                    ? "Inativar cadastro"
                    : "Ativar cadastro"}
                </Button>
              </>
            )}
          </div>

          {assistido.status !== "Falecido" && (
            <button
              onClick={marcarComoFalecido}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                background: "transparent",
                border: "1px solid var(--color-danger-text)",
                color: "var(--color-danger-text)",
                padding: "0.75rem 1.25rem",
                borderRadius: "var(--border-radius-sm)",
                fontSize: "0.875rem",
                fontWeight: "500",
                cursor: "pointer",
              }}
            >
              <AlertTriangle size={16} /> Marcar como falecido
            </button>
          )}
        </div>

        {/* TODO: MOCK — remover quando histórico real for implementado */}
        <div className="info-card">
          <h3>Histórico de acolhimento</h3>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              marginBottom: "16px",
            }}
          >
            <div
              style={{
                background: "var(--color-bg-body)",
                padding: "8px",
                borderRadius: "50%",
              }}
            >
              <Calendar size={20} color="var(--color-primary)" />
            </div>
            <div>
              <p style={{ fontWeight: 500 }}>Ação comunitária</p>
              <p
                style={{
                  fontSize: "0.75rem",
                  color: "var(--color-text-muted)",
                }}
              >
                07/11/2026 • 4 horas • Presente
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
