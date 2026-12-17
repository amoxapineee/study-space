import { protocol } from 'electron';
import fs from 'node:fs/promises';
import path from 'node:path';

// MIME нужен только для типов, которые открываются через local://: картинок и PDF.
const MIME_TYPES: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.bmp': 'image/bmp',
  '.avif': 'image/avif',
  '.pdf': 'application/pdf',
};

/**
 * Объявляет схему local:// до готовности приложения.
 * standard/secure дают обычный URL и безопасный контекст,
 * supportFetchAPI и corsEnabled нужны pdf.js для загрузки PDF.
 */
export const registerLocalScheme = () => {
  protocol.registerSchemesAsPrivileged([
    {
      scheme: 'local',
      privileges: {
        standard: true,
        secure: true,
        corsEnabled: true,
        supportFetchAPI: true,
        stream: true,
      },
    },
  ]);
};

/**
 * Обработчик local://file?path=...
 * Читает файл в main и возвращает его окну как Response.
 * Сейчас путь не ограничивается списком разрешённых каталогов.
 */
export const registerLocalProtocol = () => {
  protocol.handle('local', async (request) => {
    const url = new URL(request.url);
    const filePath = url.searchParams.get('path');

    if (!filePath) {
      return new Response('Missing path', { status: 400 });
    }

    try {
      // Файл читается целиком: превью не использует Range-запросы.
      const data = await fs.readFile(filePath);
      const mime =
        MIME_TYPES[path.extname(filePath).toLowerCase()] ??
        'application/octet-stream';

      return new Response(new Uint8Array(data), {
        headers: {
          'Content-Type': mime,
          'Access-Control-Allow-Origin': '*',
          'Cache-Control': 'no-cache',
        },
      });
    } catch {
      return new Response('File not found', { status: 404 });
    }
  });
};
