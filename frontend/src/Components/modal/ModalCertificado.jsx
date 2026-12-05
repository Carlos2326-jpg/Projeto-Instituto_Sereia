import { useState } from "react";
import { X, Download, Award } from "lucide-react";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { adminService } from "../../Services/adminService";

export function ModalCertificado({ voluntario, onClose }) {
  const [evento, setEvento] = useState("");
  const [cargaHoraria, setCargaHoraria] = useState("");
  const [dataInicio, setDataInicio] = useState("");
  const [dataFim, setDataFim] = useState("");
  const [gerando, setGerando] = useState(false);
  const [certificadoGerado, setCertificadoGerado] = useState(null);

  async function handleGerar(e) {
    e.preventDefault();
    setGerando(true);
    try {
      const resposta = await adminService.emitirCertificado(voluntario.id, {
        evento,
        carga_horaria: Number(cargaHoraria),
        data_inicio: dataInicio,
        data_fim: dataFim,
      });
      setCertificadoGerado(resposta);
    } catch (erro) {
      alert(erro.response?.data?.erro || "Erro ao emitir certificado.");
    } finally {
      setGerando(false);
    }
  }

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0,0,0,0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
    >
      <div
        style={{
          background: "white",
          padding: "32px",
          borderRadius: "12px",
          width: "100%",
          maxWidth: "500px",
          position: "relative",
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: "16px",
            right: "16px",
            background: "none",
            border: "none",
            cursor: "pointer",
            color: "var(--color-text-muted)",
          }}
        >
          <X size={24} />
        </button>

        <h2
          style={{
            color: "var(--color-primary)",
            marginBottom: "8px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <Award /> Emitir Certificado
        </h2>
        <p
          style={{
            color: "var(--color-text-muted)",
            marginBottom: "24px",
            fontSize: "0.875rem",
          }}
        >
          Voluntário: <strong>{voluntario.nome}</strong>
        </p>

        {!certificadoGerado ? (
          <form
            onSubmit={handleGerar}
            style={{ display: "flex", flexDirection: "column", gap: "16px" }}
          >
            <Input
              label="Nome do Evento/Ação"
              value={evento}
              onChange={(e) => setEvento(e.target.value)}
              required
              placeholder="Ex: Ação Comunitária de Natal"
            />
            <Input
              label="Carga Horária (horas)"
              type="number"
              value={cargaHoraria}
              onChange={(e) => setCargaHoraria(e.target.value)}
              required
              min="1"
            />

            <div style={{ display: "flex", gap: "16px" }}>
              <Input
                label="Data de Início"
                type="date"
                value={dataInicio}
                onChange={(e) => setDataInicio(e.target.value)}
                required
              />
              <Input
                label="Data de Fim"
                type="date"
                value={dataFim}
                onChange={(e) => setDataFim(e.target.value)}
                required
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              disabled={gerando}
              style={{ marginTop: "16px" }}
            >
              {gerando ? "Gerando PDF..." : "Gerar Certificado"}
            </Button>
          </form>
        ) : (
          <div style={{ textAlign: "center", padding: "24px 0" }}>
            <div
              style={{
                background: "var(--color-success-bg)",
                color: "var(--color-success-text)",
                padding: "16px",
                borderRadius: "8px",
                marginBottom: "24px",
              }}
            >
              ✅ Certificado emitido com sucesso!
            </div>
            // Na parte que mostra o botão de download após gerar:
            <button
              onClick={async () => {
                try {
                  const blob = await adminService.baixarCertificado(
                    certificadoGerado.certificadoId,
                    true,
                  );
                  const url = window.URL.createObjectURL(new Blob([blob]));
                  const link = document.createElement("a");
                  link.href = url;
                  link.setAttribute(
                    "download",
                    `Certificado_${voluntario.nome.replace(/\s+/g, "_")}.pdf`,
                  );
                  document.body.appendChild(link);
                  link.click();
                  link.parentNode.removeChild(link);
                } catch (e) {
                  alert("Erro no download.");
                }
              }}
              className="btn btn-primary"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                textDecoration: "none",
                padding: "12px 24px",
              }}
            >
              <Download size={18} /> Baixar Certificado
            </button>
            <Button
              variant="outline"
              onClick={onClose}
              style={{ marginTop: "16px", width: "100%" }}
            >
              Fechar
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
