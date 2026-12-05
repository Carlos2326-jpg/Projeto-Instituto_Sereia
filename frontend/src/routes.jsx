import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./Controllers/AuthContext";

// Auth
import Login from "./Pages/Auth/Login";
import CadastroVoluntario from "./Pages/Auth/CadastroVoluntario";
import SugerirEvento from "./Pages/Auth/SugerirEvento";
import Sugestoes from "./Pages/Admin/Sugestoes";

// Admin - Voluntários
import ListaVoluntarios from "./Pages/Voluntarios/ListaVoluntarios";
import FormularioVoluntario from "./Pages/Voluntarios/FormularioVoluntario";
import DetalhesVoluntario from "./Pages/Voluntarios/DetalhesVoluntario";

// Admin - Assistidos
import ListaAssistidos from "./Pages/PessoasAssistidas/ListaAssistidos";
import FormularioAssistido from "./Pages/PessoasAssistidas/FormularioAssistido";
import DetalhesAssistido from "./Pages/PessoasAssistidas/DetalhesAssistido";

// Admin - Aprovações
import Aprovacoes from "./Pages/Admin/Aprovacoes";

// Voluntário
import DashboardVoluntario from "./Pages/Voluntarios/DashboardVoluntario";
import MeusCertificados from "./Pages/Voluntarios/MeusCertificados";

// Atividades
import Atividades from "./Pages/Admin/Atividades";

// --- Componentes de Proteção ---

function Protegida({ children }) {
  const { autenticado } = useAuth();
  return autenticado ? children : <Navigate to="/login" replace />;
}

function ApenasAdmin({ children }) {
  const { sessao } = useAuth();
  if (sessao?.tipo !== "admin") {
    return <Navigate to="/meu-dashboard" replace />;
  }
  return children;
}

// --- Rotas ---

export default function AppRoutes() {
  return (
    <Routes>
      {/* Rotas Públicas */}
      <Route path="/login" element={<Login />} />
      <Route path="/cadastro" element={<CadastroVoluntario />} />
      <Route path="/sugerir-evento" element={<SugerirEvento />} />
      <Route
        path="/admin/sugestoes"
        element={
          <Protegida>
            <ApenasAdmin>
              <Sugestoes />
            </ApenasAdmin>
          </Protegida>
        }
      />
      {/* Redirecionamento Inicial */}
      <Route path="/" element={<Navigate to="/meu-dashboard" replace />} />

      {/* Rotas do Voluntário Comum */}
      <Route
        path="/meu-dashboard"
        element={
          <Protegida>
            <DashboardVoluntario />
          </Protegida>
        }
      />
      <Route
        path="/meus-certificados"
        element={
          <Protegida>
            <MeusCertificados />
          </Protegida>
        }
      />

      {/* Rotas do Admin - Voluntários */}
      <Route
        path="/voluntarios"
        element={
          <Protegida>
            <ApenasAdmin>
              <ListaVoluntarios />
            </ApenasAdmin>
          </Protegida>
        }
      />
      <Route
        path="/voluntarios/novo"
        element={
          <Protegida>
            <ApenasAdmin>
              <FormularioVoluntario />
            </ApenasAdmin>
          </Protegida>
        }
      />
      <Route
        path="/voluntarios/:id"
        element={
          <Protegida>
            <ApenasAdmin>
              <DetalhesVoluntario />
            </ApenasAdmin>
          </Protegida>
        }
      />
      <Route
        path="/voluntarios/:id/editar"
        element={
          <Protegida>
            <ApenasAdmin>
              <FormularioVoluntario />
            </ApenasAdmin>
          </Protegida>
        }
      />

      {/* Rotas do Admin - Assistidos */}
      <Route
        path="/assistidos"
        element={
          <Protegida>
            <ApenasAdmin>
              <ListaAssistidos />
            </ApenasAdmin>
          </Protegida>
        }
      />
      <Route
        path="/assistidos/novo"
        element={
          <Protegida>
            <ApenasAdmin>
              <FormularioAssistido />
            </ApenasAdmin>
          </Protegida>
        }
      />
      <Route
        path="/assistidos/:id"
        element={
          <Protegida>
            <ApenasAdmin>
              <DetalhesAssistido />
            </ApenasAdmin>
          </Protegida>
        }
      />
      <Route
        path="/assistidos/:id/editar"
        element={
          <Protegida>
            <ApenasAdmin>
              <FormularioAssistido />
            </ApenasAdmin>
          </Protegida>
        }
      />

      {/* Rotas do Admin - Aprovações */}
      <Route
        path="/admin/aprovacoes"
        element={
          <Protegida>
            <ApenasAdmin>
              <Aprovacoes />
            </ApenasAdmin>
          </Protegida>
        }
      />

      <Route
        path="/admin/atividades"
        element={
          <Protegida>
            <ApenasAdmin>
              <Atividades />
            </ApenasAdmin>
          </Protegida>
        }
      />

      {/* Rota 404 (Fallback) */}
      <Route path="*" element={<Navigate to="/meu-dashboard" replace />} />
    </Routes>
  );
}
