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
      await entrar(usuario, senha);
      navigate("/voluntarios"); // será redirecionado pelo ProtectedRoute/Menu se for voluntário
    } catch (err) {
      // Se for erro de cadastro pendente (status 403), mostramos a mensagem específica
      if (err.response?.status === 403 && err.response?.data?.pendente) {
        setErro(err.response.data.erro);
      } else {
        setErro(
          err.response?.data?.erro || "Não foi possível conectar ao servidor.",
        );
      }
    }
  }

  return (
    <div className="login-container">
      {/* Lado Esquerdo - Branding (Só aparece no Desktop) */}
      <div className="login-branding">
        <div className="branding-topo">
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

      {/* Lado Direito - Formulário */}
      <div className="login-form-wrapper">
        <div className="login-form-content">
          {/* Cabeçalho Mobile (Só aparece no mobile) */}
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

            {/* Substitui o antigo "Esqueceu sua senha?" */}
            <div
              style={{
                textAlign: "center",
                marginBottom: "24px",
                marginTop: "8px",
              }}
            >
              <span
                style={{
                  color: "var(--color-text-muted)",
                  fontSize: "0.875rem",
                }}
              >
                Deseja ser voluntário?{" "}
              </span>
              <Link
                to="/cadastro"
                style={{
                  color: "var(--color-primary)",
                  fontWeight: 500,
                  fontSize: "0.875rem",
                  textDecoration: "none",
                }}
              >
                Cadastre-se aqui
              </Link>
            </div>

            {erro && (
              <p
                style={{
                  color: "var(--color-danger-text)",
                  marginBottom: "16px",
                  fontSize: "0.875rem",
                  textAlign: "center",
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
