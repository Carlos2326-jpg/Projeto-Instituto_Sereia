import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Download,
  Upload,
  CheckCircle,
  Eye,
  EyeOff,
} from "lucide-react";
import { Input } from "../../Components/ui/Input";
import { Button } from "../../Components/ui/Button";
import { api } from "../../Services/api";
import {
  mascararCpf,
  mascararTelefone,
  mascararCep,
  limparCpf,
} from "../../Utils/formatadores";
import { useBuscaCep } from "../../Hooks/useBuscaCep";
import "../../Assets/Styles/Pages/Voluntarios/FormularioVoluntario.css";
import "../../Assets/Styles/Pages/Auth/LoginPage.css";

export default function CadastroVoluntario() {
  const navigate = useNavigate();
  const { buscarCep } = useBuscaCep();

  const [etapa, setEtapa] = useState(1); // 1 = Dados, 2 = Termo e Senha, 3 = Sucesso
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");
  const [arquivoUrl, setArquivoUrl] = useState("");
  const [arquivoAssinado, setArquivoAssinado] = useState(null);

  const [dados, setDados] = useState({
    nome: "",
    cpf: "",
    data_nascimento: "",
    email: "",
    telefone: "",
    cep: "",
    logradouro: "",
    numero: "",
    complemento: "",
    bairro: "",
    cidade: "",
  });

  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    if (name === "cpf") return setDados({ ...dados, cpf: mascararCpf(value) });
    if (name === "telefone")
      return setDados({ ...dados, telefone: mascararTelefone(value) });
    if (name === "cep") {
      const cepFormatado = mascararCep(value);
      setDados({ ...dados, cep: cepFormatado });
      buscarCep(cepFormatado, setDados);
      return;
    }
    setDados({ ...dados, [name]: value });
  }

  async function gerarTermo(e) {
    e.preventDefault();
    setErro("");
    setCarregando(true);
    try {
      const resposta = await api.post("/registro/termo", {
        ...dados,
        cpf: limparCpf(dados.cpf),
      });
      setArquivoUrl(`http://localhost:3001${resposta.data.arquivoUrl}`);
      setEtapa(2);
    } catch (err) {
      setErro(err.response?.data?.erro || "Erro ao gerar o termo.");
    } finally {
      setCarregando(false);
    }
  }

  async function finalizar(e) {
    e.preventDefault();
    setErro("");

    if (senha.length < 8)
      return setErro("A senha precisa ter pelo menos 8 caracteres.");
    if (senha !== confirmarSenha) return setErro("As senhas não coincidem.");
    if (!arquivoAssinado) return setErro("Envie o termo assinado em PDF.");

    setCarregando(true);
    try {
      const formData = new FormData();
      formData.append("nome", dados.nome);
      formData.append("cpf", limparCpf(dados.cpf));
      formData.append("email", dados.email);
      formData.append("telefone", dados.telefone);
      formData.append("cidade", dados.cidade);
      formData.append("senha", senha);
      formData.append("termo_assinado", arquivoAssinado);

      await api.post("/registro/finalizar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setEtapa(3);
    } catch (err) {
      setErro(err.response?.data?.erro || "Erro ao finalizar o cadastro.");
    } finally {
      setCarregando(false);
    }
  }

  if (etapa === 3) {
    return (
      <div className="login-container">
        <div
          className="login-form-wrapper"
          style={{
            justifyContent: "center",
            alignItems: "center",
            textAlign: "center",
            maxWidth: "600px",
          }}
        >
          <CheckCircle size={64} color="var(--color-success-text)" />
          <h2 style={{ color: "var(--color-primary)", marginTop: "16px" }}>
            Cadastro enviado!
          </h2>
          <p
            style={{ color: "var(--color-text-muted)", margin: "16px 0 24px" }}
          >
            Seu termo foi enviado e está em análise. Você poderá acessar o
            sistema assim que o administrador aprovar.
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
        style={{ maxWidth: "900px", margin: "0 auto", padding: "40px 24px" }}
      >
        <div className="back-link" onClick={() => navigate("/login")}>
          <ArrowLeft size={18} /> Voltar para o login
        </div>

        <h1 className="page-title">Seja um voluntário do Instituto Sereia</h1>
        <p className="page-subtitle" style={{ marginBottom: "32px" }}>
          {etapa === 1
            ? "Preencha seus dados para gerar o Termo de Adesão."
            : "Baixe o termo, assine pelo Gov.br e envie de volta."}
        </p>

        {erro && (
          <p
            style={{
              color: "var(--color-danger-text)",
              marginBottom: "16px",
              fontWeight: "500",
            }}
          >
            {erro}
          </p>
        )}

        {etapa === 1 && (
          <form onSubmit={gerarTermo}>
            <div className="form-section">
              <h3>Dados pessoais</h3>
              <div className="form-grid">
                <Input
                  label="Nome completo *"
                  name="nome"
                  value={dados.nome}
                  onChange={handleChange}
                  required
                />
                <Input
                  label="CPF *"
                  name="cpf"
                  value={dados.cpf}
                  onChange={handleChange}
                  required
                  placeholder="000.000.000-00"
                />
                <Input
                  label="Data de nascimento"
                  name="data_nascimento"
                  type="date"
                  value={dados.data_nascimento}
                  onChange={handleChange}
                />
                <Input
                  label="E-mail *"
                  name="email"
                  type="email"
                  value={dados.email}
                  onChange={handleChange}
                  required
                />
                <Input
                  label="Telefone *"
                  name="telefone"
                  value={dados.telefone}
                  onChange={handleChange}
                  required
                  placeholder="(00) 00000-0000"
                />
              </div>
            </div>

            <div className="form-section">
              <h3>Endereço</h3>
              <div className="form-grid">
                <Input
                  label="CEP"
                  name="cep"
                  value={dados.cep}
                  onChange={handleChange}
                  placeholder="00000-000"
                />
                <Input
                  label="Logradouro"
                  name="logradouro"
                  value={dados.logradouro}
                  onChange={handleChange}
                />
                <Input
                  label="Número"
                  name="numero"
                  value={dados.numero}
                  onChange={handleChange}
                />
                <Input
                  label="Complemento"
                  name="complemento"
                  value={dados.complemento}
                  onChange={handleChange}
                />
                <Input
                  label="Bairro"
                  name="bairro"
                  value={dados.bairro}
                  onChange={handleChange}
                />
                <Input
                  label="Cidade / UF"
                  name="cidade"
                  value={dados.cidade}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-actions">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/login")}
              >
                Cancelar
              </Button>
              <Button type="submit" variant="primary" disabled={carregando}>
                {carregando ? "Gerando..." : "Gerar Termo de Adesão"}
              </Button>
            </div>
          </form>
        )}

        {etapa === 2 && (
          <form onSubmit={finalizar}>
            <div className="form-section">
              <h3>Termo de Adesão</h3>
              <div
                style={{
                  background: "var(--color-bg-body)",
                  padding: "16px",
                  borderRadius: "8px",
                  marginBottom: "24px",
                }}
              >
                <p style={{ marginBottom: "8px", fontWeight: 500 }}>
                  1. Baixe e assine o termo
                </p>
                <a
                  href={arquivoUrl}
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
                  <Download size={18} /> Baixar Termo (PDF)
                </a>
                <p
                  style={{
                    fontSize: "0.75rem",
                    color: "var(--color-text-muted)",
                    marginTop: "8px",
                  }}
                >
                  Assine digitalmente pelo Gov.br e envie o PDF assinado abaixo.
                </p>
              </div>

              <div style={{ marginBottom: "24px" }}>
                <p style={{ marginBottom: "8px", fontWeight: 500 }}>
                  2. Envie o termo assinado
                </p>
                <label
                  className="btn btn-outline"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    cursor: "pointer",
                  }}
                >
                  <Upload size={18} />{" "}
                  {arquivoAssinado ? arquivoAssinado.name : "Selecionar PDF"}
                  <input
                    type="file"
                    accept=".pdf"
                    style={{ display: "none" }}
                    onChange={(e) => setArquivoAssinado(e.target.files[0])}
                  />
                </label>
              </div>
            </div>

            <div className="form-section">
              <h3>Senha de Acesso</h3>
              <div className="form-grid">
                <div className="input-icon-wrapper">
                  <Input
                    label="Senha (mín. 8 caracteres) *"
                    type={mostrarSenha ? "text" : "password"}
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="icon-eye"
                    onClick={() => setMostrarSenha(!mostrarSenha)}
                    style={{ top: "42px" }}
                  >
                    {mostrarSenha ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <Input
                  label="Confirmar senha *"
                  type="password"
                  value={confirmarSenha}
                  onChange={(e) => setConfirmarSenha(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-actions">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEtapa(1)}
              >
                Voltar
              </Button>
              <Button type="submit" variant="primary" disabled={carregando}>
                {carregando ? "Enviando..." : "Finalizar Cadastro"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
