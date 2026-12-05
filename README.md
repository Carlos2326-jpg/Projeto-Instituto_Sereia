# 🌊 Instituto Sereia - Sistema de Gestão Institucional

Sistema web completo para gestão de voluntários, pessoas assistidas, emissão de certificados e gestão de eventos do **Instituto Sereia**. O projeto foi construído com uma arquitetura robusta e foco na segurança dos dados e na experiência do usuário.

## 📋 Funcionalidades

*   **🔐 Autenticação e Níveis de Acesso:**
    *   Login seguro com JWT (JSON Web Token).
    *   Separação de permissões entre **Administradores** e **Voluntários**.
    *   Fluxo de auto-cadastro para novos voluntários.
*   **👥 Gestão de Pessoas:**
    *   Cadastro completo de Voluntários e Pessoas Assistidas.
    *   Geração automática de **Código Único (Código Sereia)** baseado no CPF.
    *   Controle de status (Ativo, Inativo, Falecido).
    *   Mascaramento de CPF na visualização (LGPD).
*   **📄 Termos de Adesão:**
    *   Geração de PDF do termo de adesão para o voluntário assinar.
    *   Upload do termo assinado pelo voluntário.
    *   Painel administrativo para aprovação ou rejeição do termo.
*   **🏆 Atividades e Certificados:**
    *   Cadastro de eventos/atividades com período e carga horária.
    *   Vinculação de voluntários às atividades.
    *   Emissão automática de Certificados em PDF (com QR Code e Código de Barras).
    *   Validação de autenticidade do certificado.
*   **💡 Sugestões da Comunidade:**
    *   Formulário público (sem login) para qualquer pessoa sugerir novos eventos.
    *   Painel administrativo para avaliar as sugestões recebidas.

---

## 🛠️ Tecnologias Utilizadas

### Backend
*   **Node.js** + **Express** (API RESTful)
*   **MySQL** (Banco de Dados Relacional)
*   **JWT (jsonwebtoken)** (Autenticação)
*   **Bcryptjs** (Criptografia de senhas)
*   **PDFKit** e **BWIP-JS** (Geração de PDFs, QR Codes e Códigos de Barras)
*   **Multer** (Upload de arquivos)
*   **Dotenv** (Variáveis de ambiente)
*   **Arquitetura MVC** (Models, Views/Routes, Controllers)

### Frontend
*   **React** (Criado com Create React App)
*   **React Router DOM** (Navegação SPA)
*   **Axios** (Consumo da API)
*   **Lucide React** (Ícones)
*   **CSS Modules / Vanilla CSS** (Estilização com variáveis globais)

---

## 🚀 Como rodar o projeto localmente

### Pré-requisitos
Antes de começar, você precisará ter instalado na sua máquina:
*   [Node.js](https://nodejs.org/) (versão 18 ou superior)
*   [MySQL](https://www.mysql.com/) (ou MariaDB)
*   Git

### 1. Clonar o repositório
```bash
git clone https://github.com/seu-usuario/projeto-instituto-sereia.git
cd projeto-instituto-sereia
```

### 2. Configurar o Banco de Dados
1. Abra o MySQL (via terminal ou ferramenta como phpMyAdmin/Workbench).
2. Importe o arquivo `database.sql` que está na raiz do projeto:
   ```bash
   mysql -u root -p < database.sql
   ```
   *(Isso criará o banco, todas as tabelas e as configurações iniciais).*

### 3. Rodar o Backend
1. Acesse a pasta do backend:
   ```bash
   cd backend
   ```
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Crie o arquivo de variáveis de ambiente. Renomeie o `.env.example` para `.env` e preencha com as suas credenciais do MySQL:
   ```env
   PORT=3001
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=sua_senha_aqui
   DB_NAME=instituto_sereia
   DB_PORT=3306
   JWT_SECRET=uma_chave_muito_segura_gerada_aleatoriamente
   JWT_EXPIRES_IN=8h
   CORS_ORIGIN=http://localhost:3000
   ```
4. Crie o primeiro usuário **Administrador** (necessário para acessar o painel):
   ```bash
   npm run criar-usuario
   ```
   *(O terminal pedirá nome, usuário e senha).*
5. Inicie o servidor:
   ```bash
   npm run dev
   ```
   *(A API estará rodando em `http://localhost:3001`).*

### 4. Rodar o Frontend
1. Abra um **novo terminal** e acesse a pasta do frontend:
   ```bash
   cd frontend
   ```
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Inicie a aplicação React:
   ```bash
   npm start
   ```
   *(O navegador abrirá automaticamente em `http://localhost:3000`).*

---

## 📂 Estrutura do Projeto

```text
📦 projeto-instituto-sereia
├── 📁 backend
│   ├── 📁 assets          # Logos e imagens estáticas do sistema
│   ├── 📁 uploads         # PDFs gerados e termos assinados (não versionar)
│   ├── 📁 src
│   │   ├── 📁 config      # Conexão com o banco (Pool)
│   │   ├── 📁 controllers # Lógica de negócio
│   │   ├── 📁 middlewares # Autenticação, erro, rate-limit
│   │   ├── 📁 models      # Queries SQL
│   │   ├── 📁 routes      # Endpoints da API
│   │   ├── 📁 utils       # Geradores de PDF, validadores, etc.
│   │   ├── app.js         # Configuração do Express
│   │   └── server.js      # Inicialização do servidor
│   ├── criar_usuario.js   # Script CLI para criar Admin
│   └── package.json
│
├── 📁 frontend
|   ├── database.sql           # Script de criação do banco
|
├── 📁 frontend
│   ├── 📁 public          # index.html, manifest, ícones
│   ├── 📁 src
│   │   ├── 📁 Assets      # CSS global, variáveis e estilos de páginas
│   │   ├── 📁 Components  # UI (Buttons, Inputs) e Layout (Sidebar)
│   │   ├── 📁 Controllers # Context API (AuthContext)
│   │   ├── 📁 Hooks       # Custom hooks (ex: useBuscaCep)
│   │   ├── 📁 Pages       # Telas (Auth, Admin, Voluntarios, Assistidos)
│   │   ├── 📁 Services    # Integração com a API via Axios
│   │   ├── 📁 Utils       # Formatadores de máscara, PDF, etc.
│   │   ├── app.jsx        # Componente raiz
│   │   └── routes.jsx     # Configuração de rotas e proteção
│   └── package.json
│
├── .gitignore
├── LICENSE
├── package-lock.json
└── README.md
```

---

## 🔒 Segurança e Boas Práticas

*   **Senhas:** Armazenadas com hash usando `bcryptjs` (nunca em texto puro).
*   **Variáveis de Ambiente:** Credenciais e segredos JWT isolados no `.env` (não versionados no Git).
*   **Proteção de Rotas (Frontend):** Componentes `<Protegida>` e `<ApenasAdmin>` impedem que voluntários acessem telas de gestão.
*   **Validações no Backend:** Toda validação (CPF, e-mail, força de senha) ocorre no servidor, garantindo a integridade dos dados.
*   **SQL Injection:** Uso exclusivo de *Prepared Statements* (`?`) nas queries do MySQL.
*   **Privacidade (LGPD):** O CPF dos voluntários/assistidos é exibido de forma mascarada (`***.456.789-**`) nas telas e no PDF dos certificados.

---

👨‍💻 Autores e Desenvolvedores
Este projeto foi idealizado e desenvolvido por:

- André Luis (Andre63359)

- Iraci Teodoro (iracihub)

- João Carlos (Carlos2326-jpg)

- Guilhermo Lops (guilherme8-bit)

---

## 🤝 Como contribuir

1. Faça um fork do projeto.
2. Crie uma branch para sua feature (`git checkout -b feat/minha-feature`).
3. Commit suas mudanças seguindo o padrão de commits semânticos (`git commit -m 'feat: adiciona nova funcionalidade'`).
4. Faça o push para a branch (`git push origin feat/minha-feature`).
5. Abra um Pull Request.

---

## 📝 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

---
*Desenvolvido com carinho para o Instituto Sereia.* 🌊
