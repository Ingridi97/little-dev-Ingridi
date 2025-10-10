const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const dbConnection = require('./models/db');


const app = express();
const PORT = 8080;

// Criar pasta uploads se não existir
const uploadPath = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath);

// Configuração do multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadPath),
  filename: (req, file, cb) => cb(null, Date.now() + '_' + file.originalname)
});
const upload = multer({ storage, limits: { fileSize: 100 * 1024 * 1024 } }); // 100MB

app.use(express.static(path.join(__dirname, 'src')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Função promisificada para queries
function executePromisified(sql, values) {
  return new Promise((resolve, reject) => {
    dbConnection.query(sql, values, (err, results) => {
      if (err) reject(err);
      else resolve(results);
    });
  });
}

// Upload de arquivos
app.post('/upload', upload.fields([
  { name: 'arquivos', maxCount: 1 },
  { name: 'imagemArquivo', maxCount: 1 }
]), async (req, res) => {
  try {
    const { titulo, tipo, area, disciplina, turma, professor, resumo, links, tags, imagemURL, data } = req.body;
    const arquivo = req.files['arquivos'] ? req.files['arquivos'][0] : null;
    const imagemArquivo = req.files['imagemArquivo'] ? req.files['imagemArquivo'][0] : null;

    const query = `
      INSERT INTO arquivos 
      (titulo, tipo, area, disciplina, turma, professor, resumo, nome_arquivo, caminho_arquivo, links, tags, imagem)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const resultado = await executePromisified(query, [
      titulo, tipo, area, disciplina, turma, professor, resumo,
      arquivo ? arquivo.originalname : null,
      arquivo ? arquivo.filename : null,
      links || null,
      tags || null,
      imagemArquivo ? imagemArquivo.filename : imagemURL || null
    ]);

    res.json({ success: true, message: 'Material enviado com sucesso!', id: resultado.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Erro interno do servidor.' });
  }
});

// Listar arquivos
app.get('/arquivos', async (req, res) => {
  try {
    const arquivos = await executePromisified('SELECT * FROM arquivos ORDER BY data_upload DESC');
    res.json({ success: true, arquivos });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Erro ao listar arquivos.' });
  }
});

// Baixar arquivo
app.get('/arquivo/:filename', (req, res) => {
  const filePath = path.join(uploadPath, req.params.filename);
  res.download(filePath, err => {
    if (err) res.status(404).send('Arquivo não encontrado.');
  });
});

// Página inicial
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'src', 'index.html'));
});

app.listen(PORT, () => console.log(`Servidor rodando em http://localhost:${PORT}`));
