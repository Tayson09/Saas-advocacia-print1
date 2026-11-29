import { randomUUID } from 'node:crypto';
import { app } from 'electron';
import { access, mkdir, readFile, rmdir, unlink, writeFile } from 'node:fs/promises';
import { extname, join, relative, resolve, sep } from 'node:path';

const ALLOWED_EXTENSIONS = new Set(['.pdf', '.docx']);

function getDocumentsDirectory(): string {
  return join(app.getPath('userData'), 'documents');
}

/**
 * Garante que o caminho informado pertence à pasta de documentos
 * do Verum. Isso impede operações acidentais fora dela.
 */
function resolveDocumentPath(filePath: string): string {
  const documentsDirectory = resolve(getDocumentsDirectory());
  const resolvedPath = resolve(filePath);
  const relativePath = relative(documentsDirectory, resolvedPath);

  if (
    !relativePath ||
    relativePath === '..' ||
    relativePath.startsWith(`..${sep}`) ||
    resolve(documentsDirectory, relativePath) !== resolvedPath
  ) {
    throw new Error('Caminho de documento inválido.');
  }

  return resolvedPath;
}

export const DocumentStorage = {
  /**
   * Salva um arquivo no armazenamento local.
   * Retorna o caminho absoluto do arquivo salvo.
   */
  async save(buffer: Buffer, originalName: string): Promise<string> {
    if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
      throw new Error('O arquivo está vazio ou é inválido.');
    }

    const extension = extname(originalName).toLowerCase();

    if (!ALLOWED_EXTENSIONS.has(extension)) {
      throw new Error('Extensão de arquivo não permitida.');
    }

    const documentId = randomUUID();
    const documentDirectory = join(getDocumentsDirectory(), documentId);

    const filePath = join(documentDirectory, `document${extension}`);

    await mkdir(documentDirectory, { recursive: true });
    await writeFile(filePath, buffer, { flag: 'wx' });

    return filePath;
  },

  /**
   * Lê o conteúdo de um arquivo local.
   * O Buffer retornado poderá ser usado no upload para a API.
   */
  async read(filePath: string): Promise<Buffer> {
    const safePath = resolveDocumentPath(filePath);

    return readFile(safePath);
  },

  /**
   * Verifica se o arquivo existe e pode ser acessado.
   */
  async exists(filePath: string): Promise<boolean> {
    try {
      const safePath = resolveDocumentPath(filePath);
      await access(safePath);
      return true;
    } catch {
      return false;
    }
  },

  /**
   * Exclui o arquivo físico e sua pasta individual.
   */
  async remove(filePath: string): Promise<void> {
    const safePath = resolveDocumentPath(filePath);
    const documentDirectory = resolve(safePath, '..');

    await unlink(safePath);

    try {
      await rmdir(documentDirectory);
    } catch (error) {
      // A pasta pode não estar vazia ou já ter sido removida.
      // Não apagamos outros arquivos recursivamente.
      const code = (error as NodeJS.ErrnoException).code;

      if (code !== 'ENOENT' && code !== 'ENOTEMPTY' && code !== 'EEXIST') {
        throw error;
      }
    }
  }
};
