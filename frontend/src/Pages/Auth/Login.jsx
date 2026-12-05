import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../Controllers/AuthContext";
import { Input } from "../../Components/ui/Input";
import { Button } from "../../Components/ui/Button";
import "../../Assets/Styles/Pages/Auth/LoginPage.css";

export default function Login() {
  const { entrar } = useAuth();
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setErro("");
    try {
      // O método entrar() retorna a resposta da API (token, nome, tipo)
      const dados = await entrar(usuario, senha);

      // Redirecionamento inteligente baseado no tipo
      if (dados.tipo === "admin") {
        navigate("/voluntarios");
      } else {
        navigate("/meu-dashboard");
      }
    } catch (err) {
      setErro(
        err.response?.data?.erro || "Não foi possível conectar ao servidor.",
      );
    }
  }

  return (
    <div className="login-container">
      {/* Branding — aparece só no desktop (>= 1024px) */}
      <div className="login-branding">
        <div>
          <p className="branding-instituto">INSTITUTO</p>
          <h1 className="branding-logo">sereia</h1>
        </div>

        <div className="branding-frase">
          <h2>
            O cuidado aproxima.
            <br />A gestão fortalece.
          </h2>
          <p>Pessoas, encontros e histórias conectados em um só lugar.</p>
        </div>

        <p className="branding-footer">Juntos, fazemos a diferença.</p>
      </div>

      {/* Formulário */}
      <div className="login-form-wrapper">
        <div className="login-form-content">
          {/* Cabeçalho Mobile */}
          <div className="mobile-header">
            <p className="branding-instituto">INSTITUTO SEREIA</p>
            <h1 className="branding-logo">sereia</h1>
          </div>

          <h2 className="login-title">Bem-vindo de volta</h2>
          <p className="login-subtitle">
            Acesse sua conta para continuar cuidando do que importa.
          </p>

          <form onSubmit={handleSubmit}>
            <Input
              label="E-mail institucional"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              placeholder="seu.email@example.com"
              required
              autoFocus
            />

            <div className="input-icon-wrapper">
              <Input
                label="Senha"
                type={mostrarSenha ? "text" : "password"}
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                className="icon-eye"
                onClick={() => setMostrarSenha(!mostrarSenha)}
                aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
              >
                {mostrarSenha ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {erro && (
              <p
                style={{
                  color: "var(--color-danger-text)",
                  marginBottom: "16px",
                  fontSize: "0.875rem",
                }}
              >
                {erro}
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              style={{ width: "100%", marginBottom: "24px" }}
            >
              Entrar
            </Button>
          </form>

          <div style={{ textAlign: "center", marginBottom: "16px" }}>
            <span
              style={{ color: "var(--color-text-muted)", fontSize: "0.875rem" }}
            >
              Deseja ser voluntário?{" "}
            </span>
            <Link
              to="/cadastro"
              style={{
                color: "var(--color-primary)",
                fontWeight: 500,
                fontSize: "0.875rem",
              }}
            >
              Cadastre-se aqui
            </Link>
          </div>

          <div style={{ textAlign: "center", marginTop: "8px" }}>
            <span
              style={{ color: "var(--color-text-muted)", fontSize: "0.875rem" }}
            >
              Tem uma ideia para o Instituto?{" "}
            </span>
            <Link
              to="/sugerir-evento"
              style={{
                color: "var(--color-primary)",
                fontWeight: 500,
                fontSize: "0.875rem",
              }}
            >
              Sugira um evento
            </Link>
          </div>

          <div className="login-info-text">
            <p>Acesso exclusivo à equipe do Instituto Sereia.</p>
            <p>Seus dados são tratados com segurança e responsabilidade.</p>
          </div>
        </div>

        <p className="copyright-text">
          © {new Date().getFullYear()} Instituto Sereia - Gestão Institucional
        </p>
      </div>
    </div>
  );
}
