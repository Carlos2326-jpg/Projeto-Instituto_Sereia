const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

function gerarTermoPdf(dadosVoluntario, caminhoDestino) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const stream = fs.createWriteStream(caminhoDestino);

    doc.pipe(stream);

    // --- Cabeçalho ---
    doc.fontSize(16).font('Helvetica-Bold').text('TERMO DE ADESÃO AO VOLUNTARIADO', { align: 'center' });
    doc.moveDown();

    doc.fontSize(10).font('Helvetica').text(`Código do voluntário: VOL-${String(dadosVoluntario.id).padStart(4, '0')}`, { align: 'right' });
    doc.moveDown();

    // --- Corpo do Texto ---
    const texto = `O INSTITUTO SEREIA, sociedade civil sem fins lucrativos, com sede na cidade de Presidente Prudente, na Rua 15 de Novembro, 852, Vila Dubus, inscrita no CNPJ sob o n° 19.07.318/0001-76, vem, através deste instrumento, celebrar o presente "TERMO DE ADESÃO AO SERVIÇO VOLUNTÁRIO" com:`;

    doc.text(texto, { align: 'justify' });
    doc.moveDown();

    // Dados do Voluntário
    doc.font('Helvetica-Bold').text('DADOS DO VOLUNTÁRIO:', { underline: true });
    doc.font('Helvetica').text(`Nome: ${dadosVoluntario.nome}`);
    doc.text(`CPF: ${dadosVoluntario.cpf ? dadosVoluntario.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4') : 'Não informado'}`);
    doc.text(`Endereço: ${dadosVoluntario.logradouro || ''}, ${dadosVoluntario.numero || ''} - ${dadosVoluntario.bairro || ''}, ${dadosVoluntario.cidade || ''}`);
    doc.text(`Tel.: ${dadosVoluntario.telefone || ''} | e-mail: ${dadosVoluntario.email || ''}`);
    doc.moveDown();

    // Cláusulas
    const clausulas = [
      "1. O voluntário se compromete a auxiliar o INSTITUTO SEREIA na implementação e desenvolvimento de seus objetivos institucionais, dentro da área que mais se enquadre em suas aptidões observando as diretrizes que norteiam os trabalhos institucionais do Instituto, em consonância com seu estatuto.",
      "2. As despesas previamente autorizadas pelo INSTITUTO SEREIA e realizadas em benefício deste poderão ser reembolsadas ao voluntário mediante a comprovação dos gastos.",
      "3. O presente Termo de Adesão tem prazo indeterminado tendo seu término efetivado com o desligamento do voluntário, quando da vontade de uma das partes.",
      "4. O voluntário está ciente de que o serviço voluntário, conforme a Lei n° 9.608, de 18 de fevereiro de 1998, \"não gera vínculo empregatício, nem obrigação de natureza trabalhista, previdenciária ou afim\", não cabendo portanto, ao voluntário qualquer remuneração ou ressarcimento pelos serviços prestados ao INSTITUTO SEREIA."
    ];

    clausulas.forEach(c => {
      doc.text(c, { align: 'justify' });
      doc.moveDown(0.5);
    });

    doc.moveDown(2);
    doc.text(`Presidente Prudente, ${new Date().toLocaleDateString('pt-BR')}.`, { align: 'center' });
    doc.moveDown(4);

    // Assinaturas
    doc.text('_________________________________________________', { align: 'center' });
    doc.text('Voluntário', { align: 'center' });
    doc.moveDown(2);
    doc.text('_________________________________________________', { align: 'center' });
    doc.text('Representante do Instituto Sereia', { align: 'center' });

    doc.end();

    stream.on('finish', () => resolve(caminhoDestino));
    stream.on('error', reject);
  });
}

module.exports = { gerarTermoPdf };