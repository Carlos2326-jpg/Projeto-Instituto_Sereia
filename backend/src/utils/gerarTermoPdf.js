const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

function gerarTermoPdf(dadosVoluntario, caminhoDestino) {
  return new Promise((resolve, reject) => {
    try {
      // 1. Garante que a pasta de destino (uploads) exista
      const pastaDestino = path.dirname(caminhoDestino);
      if (!fs.existsSync(pastaDestino)) {
        fs.mkdirSync(pastaDestino, { recursive: true });
      }

      const doc = new PDFDocument({ margin: 50 });
      const stream = fs.createWriteStream(caminhoDestino);

      doc.pipe(stream);

      // --- 2. Cabeçalho com Logos ---
      const logoPath = path.resolve(__dirname, '..', '..', 'assets', 'logo-instituto.png');
      const logoCirculoPath = path.resolve(__dirname, '..', '..', 'assets', 'logo-circulo.png');

      // Tenta desenhar as imagens, mas não quebra se não encontrar
      if (fs.existsSync(logoCirculoPath)) {
        try {
          doc.image(logoCirculoPath, 50, 45, { width: 70 });
        } catch (e) {
          console.log("Aviso: Erro ao carregar logo-circulo.");
        }
      }

      if (fs.existsSync(logoPath)) {
        try {
          doc.image(logoPath, 400, 50, { width: 140 });
        } catch (e) {
          console.log("Aviso: Erro ao carregar logo-instituto.");
        }
      }

      doc.moveDown(4);

      // --- 3. Título e Código ---
      doc.fontSize(14).font('Helvetica-Bold').text('TERMO DE ADESÃO AO VOLUNTARIADO', { align: 'center' });
      doc.moveDown();

      // CÓDIGO SEREIA
      doc.fontSize(10).font('Helvetica-Bold')
        .text(`Código de Identificação: ${dadosVoluntario.codigo_sereia || 'Não gerado'}`, { align: 'right' });
      doc.moveDown(2);

      // --- 4. Corpo do Texto (Sem os dados pessoais, conforme solicitado) ---
      doc.fontSize(11).font('Helvetica');

      const texto = `O INSTITUTO SEREIA, sociedade civil sem fins lucrativos, com sede na cidade de Presidente Prudente, na Rua 15 de Novembro, 852, Vila Dubus, inscrita no CNPJ sob o n° 19.07.318/0001-76, vem, através deste instrumento, celebrar o presente "TERMO DE ADESÃO AO SERVIÇO VOLUNTÁRIO" com o(a) voluntário(a) devidamente cadastrado(a) em nosso sistema.`;

      doc.text(texto, { align: 'justify', lineGap: 4 });
      doc.moveDown(2);

      // Cláusulas
      const clausulas = [
        "1. O voluntário se compromete a auxiliar o INSTITUTO SEREIA na implementação e desenvolvimento de seus objetivos institucionais, dentro da área que mais se enquadre em suas aptidões observando as diretrizes que norteiam os trabalhos institucionais do Instituto, em consonância com seu estatuto.",
        "2. As despesas previamente autorizadas pelo INSTITUTO SEREIA e realizadas em benefício deste poderão ser reembolsadas ao voluntário mediante a comprovação dos gastos.",
        "3. O presente Termo de Adesão tem prazo indeterminado tendo seu término efetivado com o desligamento do voluntário, quando da vontade de uma das partes.",
        "4. O voluntário está ciente de que o serviço voluntário, conforme a Lei n° 9.608, de 18 de fevereiro de 1998, \"não gera vínculo empregatício, nem obrigação de natureza trabalhista, previdenciária ou afim\", não cabendo portanto, ao voluntário qualquer remuneração ou ressarcimento pelos serviços prestados ao INSTITUTO SEREIA."
      ];

      clausulas.forEach(c => {
        doc.text(c, { align: 'justify', lineGap: 4 });
        doc.moveDown(1);
      });

      // --- 5. Data e Assinaturas ---
      doc.moveDown(3);
      doc.text(`Presidente Prudente, ${new Date().toLocaleDateString('pt-BR')}.`, { align: 'center' });
      doc.moveDown(4);

      doc.text('_________________________________________________', { align: 'center' });
      doc.text('Voluntário', { align: 'center' });
      doc.moveDown(2);
      doc.text('_________________________________________________', { align: 'center' });
      doc.text('Representante do Instituto Sereia', { align: 'center' });

      doc.end();

      stream.on('finish', () => resolve(caminhoDestino));
      stream.on('error', (err) => reject(err));

    } catch (erro) {
      reject(erro);
    } 
  });
}

module.exports = { gerarTermoPdf };