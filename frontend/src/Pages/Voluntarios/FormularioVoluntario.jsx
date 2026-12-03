import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { AppLayout } from "../../Components/layout/AppLayout";
import { FormularioPessoa } from "../../Components/layout/FormularioPessoa";
import { voluntarioService } from "../../Services/voluntariosService";
import {
  estadoInicialPessoa,
  limparNulos,
} from "../../Utils/formularioHelpers";

export default function FormularioVoluntario() {
  const { id } = useParams();
  const [dadosIniciais, setDadosIniciais] = useState(null);

  useEffect(() => {
    if (id) {
      voluntarioService.buscarPorId(id).then((dados) => {
        setDadosIniciais(limparNulos(dados));
      });
    } else {
      setDadosIniciais(estadoInicialPessoa());
    }
  }, [id]);

  if (!dadosIniciais) return <AppLayout>Carregando...</AppLayout>;

  const onSalvar = (dados) => {
    return id
      ? voluntarioService.atualizar(id, dados)
      : voluntarioService.criar(dados);
  };

  return (
    <AppLayout>
      <FormularioPessoa
        titulo={id ? "Editar voluntário" : "Novo cadastro • voluntários"}
        rotaVoltar="/voluntarios"
        dadosIniciais={dadosIniciais}
        onSalvar={onSalvar}
      />
    </AppLayout>
  );
}