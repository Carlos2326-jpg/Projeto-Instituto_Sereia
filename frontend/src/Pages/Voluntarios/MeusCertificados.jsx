import { useState, useEffect } from "react";
import { AppLayout } from "../../Components/layout/AppLayout";
import { Download, Award } from "lucide-react";
import { voluntarioService } from "../../Services/voluntariosService";
import { formatarData } from "../../Utils/formatadores";

export default function MeusCertificados() {
  const [certificados, setCertificados] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    voluntarioService
      .meusCertificados()
      .then(setCertificados)
      .catch(() => alert("Erro ao carregar certificados."))
      .finally(() => setCarregando(false));
  }, []);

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
              <a
                href={voluntarioService.getUrlDownloadCertificado(c.id)}
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  textDecoration: "none",
                }}
              >
                <Download size={18} /> Baixar
              </a>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
