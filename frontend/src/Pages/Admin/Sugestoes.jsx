import { useState, useEffect } from "react";
import { AppLayout } from "../../Components/layout/AppLayout";
import { Badge } from "../../Components/ui/Badge";
import { sugestaoService } from "../../Services/sugestaoService";

export default function Sugestoes() {
  const [sugestoes, setSugestoes] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    carregarSugestoes();
  }, []);

  async function carregarSugestoes() {
    try {
      setCarregando(true);
      const dados = await sugestaoService.listar();
      setSugestoes(dados);
    } catch (erro) {
      alert("Erro ao carregar sugestões.");
    } finally {
      setCarregando(false);
    }
  }

  async function handleAvaliar(id, status) {
    if (!window.confirm(`Deseja marcar como ${status}?`)) return;
    try {
      await sugestaoService.avaliar(id, status);
      carregarSugestoes();
    } catch (erro) {
      alert("Erro ao avaliar.");
    }
  }

  return (
    <AppLayout>
      <h1 className="page-title" style={{ marginBottom: "24px" }}>
        Sugestões de Eventos
      </h1>

      {carregando ? (
        <p>Carregando...</p>
      ) : sugestoes.length === 0 ? (
        <div
          className="info-card"
          style={{ textAlign: "center", padding: "40px" }}
        >
          <p style={{ color: "var(--color-text-muted)" }}>
            Nenhuma sugestão recebida ainda.
          </p>
        </div>
      ) : (
        <div style={{ display: "grid", gap: "16px" }}>
          {sugestoes.map((s) => (
            <div
              key={s.id}
              className="info-card"
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "24px",
              }}
            >
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    marginBottom: "8px",
                  }}
                >
                  <h3 style={{ color: "var(--color-primary)", margin: 0 }}>
                    {s.titulo_evento}
                  </h3>
                  <Badge status={s.status}>{s.status}</Badge>
                </div>
                <p style={{ fontWeight: 500, marginBottom: "4px" }}>
                  Enviado por: {s.nome_sugestor} ({s.email_sugestor})
                </p>
                {s.telefone_sugestor && (
                  <p style={{ fontSize: "0.875rem", marginBottom: "8px" }}>
                    Tel: {s.telefone_sugestor}
                  </p>
                )}
                <p
                  style={{
                    fontSize: "0.875rem",
                    color: "var(--color-text-muted)",
                    lineHeight: 1.5,
                  }}
                >
                  {s.descricao}
                </p>
              </div>

              {s.status === "Pendente" && (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                    justifyContent: "center",
                  }}
                >
                  <button
                    onClick={() => handleAvaliar(s.id, "Aprovado")}
                    style={{
                      background: "var(--color-success-bg)",
                      color: "var(--color-success-text)",
                      border: "none",
                      padding: "8px 16px",
                      borderRadius: "6px",
                      cursor: "pointer",
                    }}
                  >
                    Aprovar
                  </button>
                  <button
                    onClick={() => handleAvaliar(s.id, "Recusado")}
                    style={{
                      background: "var(--color-danger-bg)",
                      color: "var(--color-danger-text)",
                      border: "none",
                      padding: "8px 16px",
                      borderRadius: "6px",
                      cursor: "pointer",
                    }}
                  >
                    Recusar
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
