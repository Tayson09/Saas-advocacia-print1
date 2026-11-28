import fs from 'node:fs';
import path from 'node:path';
import { StorageService } from './modules/storage/storage.service.js';

async function testUpload() {
  try {
    const filePath = path.resolve('sample.pdf');
    const file = fs.readFileSync(filePath);

    const result = await StorageService.upload(
      file,
      `testes/${crypto.randomUUID()}.pdf`,
      'application/pdf'
    );

    console.log('Arquivo enviado com sucesso!');
    console.log('Caminho:', result.path);

  } catch (error) {
    console.error('Erro no teste:', error);
  }
}

testUpload();