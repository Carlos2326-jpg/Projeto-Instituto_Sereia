import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./Controllers/AuthContext";
import Login from "./Pages/Auth/Login";
import Aprovacoes from "./Pages/Admin/Aprovacoes";
import ListaVoluntarios from "./Pages/Voluntarios/ListaVoluntarios";
import FormularioVoluntario from "./Pages/Voluntarios/FormularioVoluntario";
import DetalhesVoluntario from "./Pages/Voluntarios/DetalhesVoluntario";
import ListaAssistidos from "./Pages/PessoasAssistidas/ListaAssistidos";
import FormularioAssistido from "./Pages/PessoasAssistidas/FormularioAssistido";
import DetalhesAssistido from "./Pages/PessoasAssistidas/DetalhesAssistido";
import CadastroVoluntario from "./Pages/Auth/CadastroVoluntario";
import MeusCertificados from "./Pages/Voluntarios/MeusCertificados";

function Protegida({ children }) {
  const { autenticado } = useAuth();
  return autenticado ? children : <Navigate to="/login" replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/admin/aprovacoes"
        element={
          <Protegida>
            <Aprovacoes />
          </Protegida>
        }
      />
      <Route path="/" element={<Navigate to="/voluntarios" />} />
      <Route
        path="/voluntarios"
        element={
          <Protegida>
            <ListaVoluntarios />
          </Protegida>
        }
      />
      <Route
        path="/voluntarios/novo"
        element={
          <Protegida>
            <FormularioVoluntario />
          </Protegida>
        }
      />
      <Route
        path="/voluntarios/:id"
        element={
          <Protegida>
            <DetalhesVoluntario />
          </Protegida>
        }
      />
      <Route
        path="/voluntarios/:id/editar"
        element={
          <Protegida>
            <FormularioVoluntario />
          </Protegida>
        }
      />
      <Route
        path="/assistidos"
        element={
          <Protegida>
            <ListaAssistidos />
          </Protegida>
        }
      />
      <Route
        path="/assistidos/novo"
        element={
          <Protegida>
            <FormularioAssistido />
          </Protegida>
        }
      />
      <Route
        path="/assistidos/:id"
        element={
          <Protegida>
            <DetalhesAssistido />
          </Protegida>
        }
      />
      <Route
        path="/assistidos/:id/editar"
        element={
          <Protegida>
            <FormularioAssistido />
          </Protegida>
        }
      />
      <Route path="*" element={<Navigate to="/voluntarios" />} />
      <Route path="/cadastro" element={<CadastroVoluntario />} />{" "}
      {/* pública */}
      <Route
        path="/meus-certificados"
        element={
          <Protegida>
            <MeusCertificados />
          </Protegida>
        }
      />
    </Routes>
  );
}
