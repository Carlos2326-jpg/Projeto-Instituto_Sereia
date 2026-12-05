const db = require('../config/database');
const fs = require('fs');
const path = require('path');
const { gerarTermoPdf } = require('../utils/gerarTermoPdf');

// 1. LISTAR TERMOS PENDENTES
async function listarTermos(req, res) {
  try {
    const [linhas] = await db.query(`
      SELECT t.id, t.status, t.data_envio, t.arquivo_assinado,
             u.id AS usuario_id, u.nome, u.usuario AS email
      FROM termos_voluntarios t
      JOIN usuarios u ON u.id = t.usuario_id
      WHERE t.status IN ('Pendente', 'Em Processo')
      ORDER BY t.data_envio ASC
    `);
    res.json(linhas);
  } catch (erro) {
    console.error("Erro ao listar termos:", erro);
    res.status(500).json({ erro: 'Erro ao buscar termos pendentes.' });
  }
}

// 2. AVALIAR TERMO (Aprovar / Reprovar)
async function avaliarTermo(req, res) {
  const { id } = req.params; // ID do termo
  const { status } = req.body; // 'Aprovado' ou 'Reprovado'

  if (!['Aprovado', 'Reprovado'].includes(status)) {
    return res.status(400).json({ erro: 'Status inválido.' });
  }

  try {
    const [termo] = await db.query('SELECT * FROM termos_voluntarios WHERE id = ?', [id]);

    if (termo.length === 0) {
      return res.status(404).json({ erro: 'Termo não encontrado.' });
    }

    await db.query(
      'UPDATE termos_voluntarios SET status = ?, data_aprovacao = NOW() WHERE id = ?',
      [status, id]
    );

    res.json({ mensagem: `Termo ${status.toLowerCase()} com sucesso.` });
  } catch (erro) {
    console.error("Erro ao avaliar termo:", erro);
    res.status(500).json({ erro: 'Erro ao avaliar o termo.' });
  }
}

// 3. BAIXAR O TERMO ASSINADO (que o voluntário upou)
async function baixarTermo(req, res) {
  const { id } = req.params; // ID do termo
  
  try {
    // Precisamos buscar o arquivo E o nome do voluntário (via JOIN)
    const [termo] = await db.query(`
      SELECT t.arquivo_assinado, u.nome 
      FROM termos_voluntarios t
      JOIN usuarios u ON u.id = t.usuario_id
      WHERE t.id = ?
    `, [id]);
    
    if (!termo[0] || !termo[0].arquivo_assinado) {
      return res.status(404).json({ erro: 'Arquivo não encontrado.' });
    }

    const caminho = path.resolve(__dirname, '..', '..', 'uploads', termo[0].arquivo_assinado);
    
    if (!fs.existsSync(caminho)) {
      return res.status(404).json({ erro: 'Arquivo físico não encontrado na pasta uploads.' });
    }

    // Prepara o nome bonito para o download
    const dataAtual = new Date().toLocaleDateString('pt-BR').replace(/\//g, '-');
    const nomeVoluntario = termo[0].nome.replace(/\s+/g, '_'); // Troca espaços por underline
    const nomeDownload = `Termo_Assinado_${nomeVoluntario}_${dataAtual}.pdf`;

    res.download(caminho, nomeDownload); // Passa o nome customizado no 2º parâmetro
  } catch (erro) {
    console.error("Erro ao baixar termo:", erro);
    res.status(500).json({ erro: 'Erro ao baixar o arquivo.' });
  }
}

// 4. GERAR NOVO TERMO (Admin gera PDF limpo para o Voluntário)
async function gerarTermoAdmin(req, res) {
  const { id } = req.params; // ID do voluntário
  
  try {
    const [voluntario] = await db.query(
      'SELECT id, nome, cpf, codigo_sereia, email, telefone, logradouro, numero, bairro, cidade FROM voluntarios WHERE id = ?', 
      [id]
    );
    
    if (!voluntario[0]) {
      return res.status(404).json({ erro: 'Voluntário não encontrado.' });
    }

    const nomeArquivoFisico = `termo-gerado-${id}.pdf`;
    const caminhoCompleto = path.resolve(__dirname, '..', '..', 'uploads', nomeArquivoFisico);

    await gerarTermoPdf(voluntario[0], caminhoCompleto);
    
    // Prepara o nome bonito
    const dataAtual = new Date().toLocaleDateString('pt-BR').replace(/\//g, '-');
    const nomeVoluntario = voluntario[0].nome.replace(/\s+/g, '_');
    const nomeDownload = `Termo_Adesao_${nomeVoluntario}_${dataAtual}.pdf`;

    res.download(caminhoCompleto, nomeDownload, (err) => {
      if (err) console.error("Erro no download:", err);
      // Deleta o arquivo temporário após o download
      if (fs.existsSync(caminhoCompleto)) {
        fs.unlinkSync(caminhoCompleto);
      }
    });
  } catch (erro) {
    console.error("Erro ao gerar termo admin:", erro);
    res.status(500).json({ erro: 'Erro ao gerar termo.' });
  }
}

module.exports = {
  listarTermos,
  avaliarTermo,
  baixarTermo,
  gerarTermoAdmin
};