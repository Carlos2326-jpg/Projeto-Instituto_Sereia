const multer = require('multer');
const path = require('path');
const crypto = require('crypto');

module.exports = {
  dest: path.resolve(__dirname, '..', '..', 'uploads'),
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, path.resolve(__dirname, '..', '..', 'uploads'));
    },
    filename: (req, file, cb) => {
      // Gera um nome único para não sobrescrever arquivos
      crypto.randomBytes(16, (err, hash) => {
        if (err) cb(err);
        // Ex: termo-1a2b3c4d.pdf
        const fileName = `termo-${hash.toString('hex')}-${file.originalname.replace(/\s+/g, '_')}`;
        cb(null, fileName);
      });
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== '.pdf') {
      return cb(new Error('Apenas arquivos PDF são permitidos.'));
    }
    cb(null, true);
  },
};