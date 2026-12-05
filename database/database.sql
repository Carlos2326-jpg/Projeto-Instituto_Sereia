-- BANCO DE DADOS: INSTITUTO SEREIA

CREATE DATABASE IF NOT EXISTS instituto_sereia
  CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE instituto_sereia;

-- 1. Usuários do Sistema (Admins e Voluntários)
CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  usuario VARCHAR(50) NOT NULL UNIQUE,
  senha_hash VARCHAR(255) NOT NULL,
  tipo VARCHAR(20) NOT NULL DEFAULT 'voluntario' -- 'admin' ou 'voluntario'
);

-- 2. Voluntários
CREATE TABLE IF NOT EXISTS voluntarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  nome VARCHAR(150) NOT NULL,
  email VARCHAR(150),
  telefone VARCHAR(30),
  cpf CHAR(11) NOT NULL,
  codigo_sereia VARCHAR(30) UNIQUE, -- Ex: 123456789-6781002
  sexo VARCHAR(20),
  idade INT,
  estado_civil VARCHAR(30),
  status VARCHAR(10) NOT NULL DEFAULT 'Ativo', -- Ativo, Inativo, Falecido
  data_nascimento DATE,
  cep VARCHAR(9),
  logradouro VARCHAR(150),
  numero VARCHAR(10),
  complemento VARCHAR(80),
  bairro VARCHAR(80),
  cidade VARCHAR(100),
  UNIQUE KEY uq_voluntarios_usuario_cpf (usuario_id, cpf),
  CONSTRAINT fk_voluntarios_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

-- 3. Pessoas Assistidas
CREATE TABLE IF NOT EXISTS assistidos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  nome VARCHAR(150) NOT NULL,
  cpf CHAR(11),
  codigo_sereia VARCHAR(30) UNIQUE, -- Ex: 123456789-6781013
  data_nascimento DATE,
  email VARCHAR(150),
  telefone VARCHAR(30) NOT NULL,
  cep VARCHAR(9),
  logradouro VARCHAR(150),
  numero VARCHAR(10),
  complemento VARCHAR(80),
  bairro VARCHAR(80),
  cidade VARCHAR(100),
  status VARCHAR(10) NOT NULL DEFAULT 'Ativo',
  UNIQUE KEY uq_assistidos_usuario_cpf (usuario_id, cpf),
  CONSTRAINT fk_assistidos_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

-- 4. Termos de Voluntariado (Upload e Aprovação)
CREATE TABLE IF NOT EXISTS termos_voluntarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  arquivo_assinado VARCHAR(255) NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'Pendente', -- Pendente, Em Processo, Aprovado, Reprovado
  data_envio DATETIME DEFAULT CURRENT_TIMESTAMP,
  data_aprovacao DATETIME NULL,
  CONSTRAINT fk_termos_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- 5. Atividades (Eventos)
CREATE TABLE IF NOT EXISTS atividades (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(150) NOT NULL,
  carga_horaria INT NOT NULL,
  data_inicio DATE NOT NULL,
  data_fim DATE NOT NULL,
  criado_por INT NOT NULL,
  CONSTRAINT fk_atividades_admin FOREIGN KEY (criado_por) REFERENCES usuarios(id)
);

-- 6. Vínculo Voluntário <-> Atividade (Presença)
CREATE TABLE IF NOT EXISTS voluntarios_atividades (
  id INT AUTO_INCREMENT PRIMARY KEY,
  voluntario_id INT NOT NULL,
  atividade_id INT NOT NULL,
  certificado_emitido BOOLEAN DEFAULT FALSE,
  CONSTRAINT fk_va_voluntario FOREIGN KEY (voluntario_id) REFERENCES voluntarios(id) ON DELETE CASCADE,
  CONSTRAINT fk_va_atividade FOREIGN KEY (atividade_id) REFERENCES atividades(id) ON DELETE CASCADE
);

-- 7. Certificados Emitidos
CREATE TABLE IF NOT EXISTS certificados (
  id INT AUTO_INCREMENT PRIMARY KEY,
  voluntario_id INT NOT NULL,
  evento VARCHAR(150) NOT NULL,
  carga_horaria INT NOT NULL,
  data_inicio DATE NOT NULL,
  data_fim DATE NOT NULL,
  codigo_validacao VARCHAR(50) NOT NULL UNIQUE,
  data_emissao DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_certificado_voluntario FOREIGN KEY (voluntario_id) REFERENCES voluntarios(id) ON DELETE CASCADE
);

-- 8. Sugestões de Eventos (Público)
CREATE TABLE IF NOT EXISTS sugestoes_eventos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome_sugestor VARCHAR(150) NOT NULL,
  email_sugestor VARCHAR(150) NOT NULL,
  telefone_sugestor VARCHAR(30),
  titulo_evento VARCHAR(150) NOT NULL,
  descricao TEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'Pendente', -- Pendente, Aprovado, Recusado
  data_sugestao DATETIME DEFAULT CURRENT_TIMESTAMP
);