import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle } from "lucide-react";
import { Input } from "../../Components/ui/Input";
import { Button } from "../../Components/ui/Button";
import { sugestaoService } from "../../Services/sugestaoService";
import "../../Assets/Styles/Pages/Auth/LoginPage.css";

export default function SugerirEvento() {
  const navigate = useNavigate();
  const [sucesso, setSucesso] = useState(false);
  const [erro, setErro] = useState("");
  const [dados, setDados] = useState({
    nome_sugestor: "",
    email_sugestor: "",
    telefone_sugestor: "",
    titulo_evento: "",
    descricao: "",
  });

  async function handleSubmit(e) {
    e.preventDefault();
    setErro("");
    try {
      await sugestaoService.enviar(dados);
      setSucesso(true);
    } catch (err) {
      setErro(err.response?.data?.erro || "Erro ao enviar sugestão.");
    }
  }

  if (sucesso) {
    return (
      <div className="login-container">
        <div
          className="login-form-wrapper"
          style={{
            justifyContent: "center",
            alignItems: "center",
            textAlign: "center",
          }}
        >
          <CheckCircle size={64} color="var(--color-success-text)" />
          <h2 style={{ color: "var(--color-primary)", marginTop: "16px" }}>
            Sugestão enviada!
          </h2>
          <p
            style={{ color: "var(--color-text-muted)", margin: "16px 0 24px" }}
          >
            Obrigado por contribuir com o Instituto Sereia. Sua ideia será
            analisada pela nossa equipe.
          </p>
          <Button variant="primary" onClick={() => navigate("/login")}>
            Voltar para o login
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="login-container">
      <div
        className="login-form-wrapper"
        style={{ maxWidth: "720px", margin: "0 auto" }}
      >
        <button
          onClick={() => navigate("/login")}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            color: "var(--color-primary)",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            marginBottom: "24px",
          }}
        >
          <ArrowLeft size={18} /> Voltar para o login
        </button>

        <h1 className="login-title">Sugerir um Evento</h1>
        <p className="login-subtitle">
          Tem uma ideia de ação comunitária? Envie para a nossa equipe!
        </p>

        {erro && (
          <p
            style={{ color: "var(--color-danger-text)", marginBottom: "16px" }}
          >
            {erro}
          </p>
        )}

        <form onSubmit={handleSubmit}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "16px",
            }}
          >
            <Input
              label="Seu Nome *"
              value={dados.nome_sugestor}
              onChange={(e) =>
                setDados({ ...dados, nome_sugestor: e.target.value })
              }
              required
            />
            <Input
              label="Seu E-mail *"
              type="email"
              value={dados.email_sugestor}
              onChange={(e) =>
                setDados({ ...dados, email_sugestor: e.target.value })
              }
              required
            />
            <Input
              label="Telefone (opcional)"
              value={dados.telefone_sugestor}
              onChange={(e) =>
                setDados({ ...dados, telefone_sugestor: e.target.value })
              }
            />
            <Input
              label="Título da Ideia *"
              value={dados.titulo_evento}
              onChange={(e) =>
                setDados({ ...dados, titulo_evento: e.target.value })
              }
              required
            />
          </div>

          <div style={{ marginTop: "16px" }}>
            <label className="input-label">Descreva a ação comunitária *</label>
            <textarea
              className="input-field"
              rows="4"
              value={dados.descricao}
              onChange={(e) =>
                setDados({ ...dados, descricao: e.target.value })
              }
              required
              style={{ resize: "vertical" }}
            />
          </div>

          <div style={{ marginTop: "24px" }}>
            <Button type="submit" variant="primary">
              Enviar Sugestão
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
