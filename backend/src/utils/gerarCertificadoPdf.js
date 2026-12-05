const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');
const bwipjs = require('bwip-js');
const fs = require('fs');
const path = require('path');

async function gerarCertificadoPdf(dados, caminhoDestino) {
  return new Promise(async (resolve, reject) => {
    try {
      const pastaDestino = path.dirname(caminhoDestino);
      if (!fs.existsSync(pastaDestino)) {
        fs.mkdirSync(pastaDestino, { recursive: true });
      }

      const doc = new PDFDocument({ margin: 0, size: 'A4', layout: 'landscape' });
      const stream = fs.createWriteStream(caminhoDestino);
      doc.pipe(stream);

      const largura = doc.page.width;
      const altura = doc.page.height;

      // Fundo
      doc.rect(0, 0, largura, altura).fill('#ffffff');

      // Título
      doc.fillColor('#000000').fontSize(40).font('Helvetica-Bold')
        .text('CERTIFICADO', 0, 80, { align: 'center', characterSpacing: 2 });

      // Corpo
      doc.fontSize(14).font('Helvetica').fillColor('#333333')
        .text(`Certificamos que ${dados.nome}, C.P.F. n. ${dados.cpfMascarado},`, 0, 160, { align: 'center' });

      doc.fontSize(14).font('Helvetica')
        .text(`atuou como voluntário do Instituto Sereia no evento "${dados.evento}"`, 0, 190, { align: 'center' });

      doc.fontSize(14).font('Helvetica')
        .text(`com carga horária de ${dados.carga_horaria} horas.`, 0, 220, { align: 'center' });

      // Período (em itálico para destaque)
      doc.fontSize(13).font('Helvetica-Oblique')
        .text(`Período de abrangência: ${dados.periodo}`, 0, 260, { align: 'center' });

      // Data de emissão
      const dataEmissao = new Date().toLocaleDateString('pt-BR');
      doc.fontSize(12).font('Helvetica')
        .text(`Presidente Prudente, ${dataEmissao}`, 0, 310, { align: 'center' });

      // Assinatura
      doc.moveTo(largura / 2 - 100, 380).lineTo(largura / 2 + 100, 380).stroke('#000000');
      doc.fontSize(12).font('Helvetica-Bold')
        .text('Instituto Sereia', 0, 390, { align: 'center' });

      // Logo no canto inferior esquerdo
      const logoPath = path.resolve(__dirname, '..', '..', 'assets', 'logo-instituto.png');
      if (fs.existsSync(logoPath)) {
        try { doc.image(logoPath, 50, altura - 100, { width: 120 }); } catch (e) { }
      }

      // QR Code no canto inferior direito
      const urlValidacao = `http://localhost:3000/validar/${dados.codigo_validacao}`;
      const qrCodeDataUrl = await QRCode.toDataURL(urlValidacao);
      const base64Data = qrCodeDataUrl.replace(/^data:image\/png;base64,/, "");
      const qrCodeBuffer = Buffer.from(base64Data, 'base64');
      doc.image(qrCodeBuffer, largura - 120, altura - 140, { width: 70 });

      // --- CÓDIGO DE BARRAS CENTRALIZADO ---
      try {
        const barcodeBuffer = await bwipjs.toBuffer({
          bcid: 'code128',
          text: dados.codigo_validacao,
          scale: 3,
          height: 12,
          includetext: false,
        });

        // Calcula o centro da página para o código de barras
        const centroX = (largura / 2) - 100;

        doc.image(barcodeBuffer, centroX, altura - 60, { width: 200 });

        // Texto do código logo abaixo do código de barras
        doc.fontSize(9).font('Helvetica')
          .text(`Código de validação: ${dados.codigo_validacao}`, 0, altura - 40, { align: 'center' });

      } catch (err) {
        console.log("Aviso: Erro ao gerar código de barras.", err);
      }

      doc.end();
      stream.on('finish', () => resolve(caminhoDestino));
      stream.on('error', (err) => reject(err));

    } catch (erro) {
      reject(erro);
    }
  });
}

module.exports = { gerarCertificadoPdf };