import { useState, useEffect } from "react";
import { AppLayout } from "../../Components/layout/AppLayout";
import { Input } from "../../Components/ui/Input";
import { Button } from "../../Components/ui/Button";
import { api } from "../../Services/api";
import { formatarData } from "../../Utils/formatadores";

export default function Atividades() {
  const [atividades, setAtividades] = useState([]);
  const [voluntarios, setVoluntarios] = useState([]);

  const [nome, setNome] = useState("");
  const [horas, setHoras] = useState("");
  const [dataInicio, setDataInicio] = useState("");
  const [dataFim, setDataFim] = useState("");
  const [selecionados, setSelecionados] = useState([]);

  useEffect(() => {
    carregarDados();
  }, []);

    async function carregarDados() {
    try {
      const [resAtiv, resVol] = await Promise.all([
        api.get("/admin/atividades"),
        api.get("/voluntarios")
      ]);
      setAtividades(resAtiv.data || []);
      setVoluntarios(resVol.data || []);
    } catch (erro) {
      console.error("Erro ao carregar dados:", erro);
      alert("Erro ao carregar dados. Verifique o console do backend para mais detalhes.");
    }
  }

  async function handleCriar(e) {
    e.preventDefault();
    try {
      await api.post("/admin/atividades", {
        nome,
        carga_horaria: Number(horas),
        data_inicio: dataInicio,
        data_fim: dataFim,
        voluntarios: selecionados,
      });
      alert("Atividade criada!");
      setNome("");
      setHoras("");
      setDataInicio("");
      setDataFim("");
      setSelecionados([]);
      carregarDados();
    } catch (err) {
      alert(err.response?.data?.erro || "Erro ao criar atividade.");
    }
  }

  return (
    <AppLayout>
      <h1 className="page-title" style={{ marginBottom: "24px" }}>
        Gestão de Atividades
      </h1>

      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "24px" }}
      >
        {/* Form de Criação */}
        <div className="info-card">
          <h3>Nova Atividade</h3>
          <form
            onSubmit={handleCriar}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "16px",
              marginTop: "16px",
            }}
          >
            <Input
              label="Nome do Evento"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              required
            />
            <Input
              label="Carga Horária (h)"
              type="number"
              value={horas}
              onChange={(e) => setHoras(e.target.value)}
              required
            />

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "12px",
              }}
            >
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

            <div>
              <label className="input-label">Quem participou?</label>
              <div
                style={{
                  maxHeight: "150px",
                  overflowY: "auto",
                  border: "1px solid var(--color-border)",
                  padding: "8px",
                  borderRadius: "8px",
                  marginTop: "8px",
                }}
              >
                {voluntarios.map((v) => (
                  <label
                    key={v.id}
                    style={{
                      display: "block",
                      marginBottom: "8px",
                      cursor: "pointer",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={selecionados.includes(v.id)}
                      onChange={(e) => {
                        if (e.target.checked)
                          setSelecionados([...selecionados, v.id]);
                        else
                          setSelecionados(
                            selecionados.filter((id) => id !== v.id),
                          );
                      }}
                    />{" "}
                    {v.nome}
                  </label>
                ))}
              </div>
            </div>
            <Button type="submit" variant="primary">
              Criar Atividade
            </Button>
          </form>
        </div>

        {/* Lista de Atividades */}
        <div className="info-card">
          <h3>Histórico de Atividades</h3>
          <ul
            style={{
              marginTop: "16px",
              paddingLeft: "20px",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            {atividades.map((a) => (
              <li
                key={a.id}
                style={{
                  paddingBottom: "12px",
                  borderBottom: "1px solid var(--color-border)",
                }}
              >
                <strong>{a.nome}</strong>
                <span
                  style={{
                    display: "block",
                    fontSize: "0.875rem",
                    color: "var(--color-text-muted)",
                    marginTop: "4px",
                  }}
                >
                  {a.carga_horaria}h • Período: {formatarData(a.data_inicio)} a{" "}
                  {formatarData(a.data_fim)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </AppLayout>
  );
}
