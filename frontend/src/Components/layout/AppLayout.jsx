import { useState } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  Users,
  Heart,
  LogOut,
  Menu,
  Search,
  Bell,
  ShieldCheck,
  Award,
  LayoutDashboard,
  Calendar,
  Lightbulb
} from "lucide-react";
import "../../Assets/Styles/layout/AppLayout.css";
import { useAuth } from "../../Controllers/AuthContext";
import { Avatar } from "../ui/Avatar";

export function AppLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuAberto, setMenuAberto] = useState(false);

  const { sair, sessao } = useAuth();

  // Blindagem: tenta ler do contexto, se falhar, lê do sessionStorage
  const sessaoAtual =
    sessao || JSON.parse(sessionStorage.getItem("sessao") || "null");
  const isAdmin = sessaoAtual?.tipo === "admin";

  // Breadcrumb dinâmico baseado na rota atual
  let paginaAtual = "Início";
  if (location.pathname.includes("voluntarios")) paginaAtual = "Voluntários";
  if (location.pathname.includes("assistidos"))
    paginaAtual = "Pessoas Assistidas";
  if (location.pathname.includes("aprovacoes")) paginaAtual = "Aprovações";
  if (location.pathname.includes("meu-dashboard")) paginaAtual = "Meu Painel";
  if (location.pathname.includes("meus-certificados"))
    paginaAtual = "Meus Certificados";

  function handleSair() {
    sair();
    navigate("/login");
  }

  return (
    <div className="app-container">
      <aside className={`sidebar ${menuAberto ? "open" : ""}`}>
        <div className="sidebar-header">
          <p
            style={{
              fontSize: "0.65rem",
              letterSpacing: "1px",
              textTransform: "uppercase",
            }}
          >
            INSTITUTO
          </p>
          <h1>sereia</h1>
          <p style={{ fontSize: "0.75rem", opacity: 0.7 }}>
            Gestão Institucional
          </p>
        </div>

        <nav className="sidebar-menu">
          {isAdmin ? (
            /* ================= MENU ADMIN ================= */
            <>
              <NavLink to="/voluntarios" className="menu-item">
                <Users size={18} /> Voluntários
              </NavLink>
              <NavLink to="/assistidos" className="menu-item">
                <Heart size={18} /> Pessoas Assistidas
              </NavLink>
              <NavLink to="/admin/aprovacoes" className="menu-item">
                <ShieldCheck size={18} /> Aprovações
              </NavLink>
              <NavLink to="/admin/atividades" className="menu-item">
                <Calendar size={18} /> Atividades
              </NavLink>
              <NavLink to="/admin/sugestoes" className="menu-item">
                <Lightbulb size={18} /> Sugestões
              </NavLink>
            </>
          ) : (
            /* ================= MENU VOLUNTÁRIO ================= */
            <>
              <NavLink to="/meu-dashboard" className="menu-item">
                <LayoutDashboard size={18} /> Meu Painel
              </NavLink>
              <NavLink to="/meus-certificados" className="menu-item">
                <Award size={18} /> Meus Certificados
              </NavLink>
            </>
          )}
        </nav>

        <div className="sidebar-footer">
          <div
            style={{
              background: "rgba(255,255,255,0.1)",
              padding: "16px",
              borderRadius: "8px",
              marginBottom: "16px",
            }}
          >
            <p style={{ fontWeight: "bold", fontSize: "0.875rem" }}>
              Juntos, fazemos mais.
            </p>
            <p style={{ fontSize: "0.75rem", opacity: 0.8, marginTop: "4px" }}>
              Cada registro conta uma história.
            </p>
          </div>
          <button onClick={handleSair} className="menu-logout">
            <LogOut size={18} /> Sair do sistema
          </button>
        </div>
      </aside>

      <header className="topbar">
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <button
            className="menu-toggle"
            onClick={() => setMenuAberto(!menuAberto)}
          >
            <Menu size={24} />
          </button>
          <div className="topbar-breadcrumb">
            Instituto Sereia / <strong>{paginaAtual}</strong>
          </div>
        </div>

        <div className="topbar-actions">
          <Search
            size={20}
            color="var(--color-text-muted)"
            style={{ cursor: "pointer" }}
          />
          <Bell
            size={20}
            color="var(--color-text-muted)"
            style={{ cursor: "pointer" }}
          />

          <div className="user-profile">
            <Avatar nome={sessaoAtual?.nome} />
            <span>{sessaoAtual?.nome || "Usuário"}</span>
          </div>
        </div>
      </header>

      <main className="main-content">{children}</main>
    </div>
  );
}
