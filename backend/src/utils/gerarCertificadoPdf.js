const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');
const fs = require('fs');
const path = require('path');

async function gerarCertificadoPdf(dados, caminhoDestino) {
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 0, size: 'A4', layout: 'landscape' });
      const stream = fs.createWriteStream(caminhoDestino);
      doc.pipe(stream);

      const largura = doc.page.width;
      const altura = doc.page.height;

      // --- 1. Fundo e Bordas (Estilo Diploma) ---
      doc.rect(0, 0, largura, altura).fill('#f9fafb'); // Fundo cinza bem claro

      // Borda dupla (Azul Petróleo)
      doc.rect(20, 20, largura - 40, altura - 40).lineWidth(3).stroke('#154b5a');
      doc.rect(25, 25, largura - 50, altura - 50).lineWidth(1).stroke('#154b5a');

      // --- 2. Cabeçalho (Logo e Título) ---
      const logoPath = path.resolve(__dirname, '..', '..', 'uploads', 'logo-instituto.png');
      if (fs.existsSync(logoPath)) {
        // Desenha a logo no topo centralizado (tamanho 120x40)
        doc.image(logoPath, (largura - 120) / 2, 50, { width: 120 });
      }

      doc.fillColor('#154b5a').fontSize(40).font('Helvetica-Bold')
        .text('CERTIFICADO', 0, 110, { align: 'center' });

      doc.fontSize(14).font('Helvetica')
        .text('Certificamos para os devidos fins que', 0, 170, { align: 'center' });

      // --- 3. Nome e CPF ---
      doc.fontSize(28).font('Helvetica-Bold').fillColor('#1f2937')
        .text(dados.nome, 0, 200, { align: 'center' });

      doc.fontSize(12).font('Helvetica').fillColor('#4b5563')
        .text(`CPF: ${dados.cpfMascarado}`, 0, 240, { align: 'center' });

      // --- 4. Descrição ---
      const texto = `atuou como voluntário do Instituto Sereia no evento "${dados.evento}", ` +
        `com carga horária total de ${dados.carga_horaria} horas.`;

      doc.fontSize(14).fillColor('#374151')
        .text(texto, 100, 280, { align: 'center', width: largura - 200 });

      doc.fontSize(12).fillColor('#6b7280')
        .text(`Período de abrangência: ${dados.periodo}`, 0, 330, { align: 'center' });

      // --- 5. Rodapé (Data e Código) ---
      const dataEmissao = new Date().toLocaleDateString('pt-BR');
      doc.fontSize(12).fillColor('#374151')
        .text(`Presidente Prudente, ${dataEmissao}`, largura - 350, 400, { align: 'center', width: 300 });

      // Assinatura (Simulada) - Desenha uma linha
      doc.moveTo(largura - 300, 450).lineTo(largura - 50, 450).stroke('#154b5a');
      doc.fontSize(10).fillColor('#4b5563')
        .text('Instituto Sereia', largura - 350, 460, { align: 'center', width: 300 });

      // --- 6. QR Code e Código de Validação ---
      const urlValidacao = `http://localhost:3000/validar/${dados.codigo_validacao}`;
      const qrCodeDataUrl = await QRCode.toDataURL(urlValidacao);

      // Converte DataURL pra Buffer para o PDFKit aceitar
      const base64Data = qrCodeDataUrl.replace(/^data:image\/png;base64,/, "");
      const qrCodeBuffer = Buffer.from(base64Data, 'base64');

      doc.image(qrCodeBuffer, 60, 400, { width: 70 });

      doc.fontSize(9).fillColor('#374151')
        .text(`Código de validação: ${dados.codigo_validacao}`, 60, 475, { width: 150 });
      doc.fontSize(8).fillColor('#6b7280')
        .text('Acesse o site e verifique a autenticidade.', 60, 490, { width: 150 });

      doc.end();

      stream.on('finish', () => resolve(caminhoDestino));
      stream.on('error', reject);

    } catch (erro) {
      reject(erro);
    }
  });
}

module.exports = { gerarCertificadoPdf };