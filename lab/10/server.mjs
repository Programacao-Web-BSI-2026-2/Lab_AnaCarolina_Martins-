
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';

const PORT = 3000;


const PUBLIC_DIR = path.resolve(import.meta.dirname, 'public');


const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

const server = http.createServer(async (req, res) => {
  try {

    const { pathname } = new URL(req.url, `http://${req.headers.host}`);

   
    const requestedPath = pathname === '/' ? '/index.html' : pathname;

 
    const filePath = path.resolve(PUBLIC_DIR, `.${requestedPath}`);

 
    if (!filePath.startsWith(PUBLIC_DIR)) {
      res.writeHead(403, {
        'Content-Type': 'text/plain; charset=utf-8'
      });

      return res.end('403 - Acesso negado.');
    }


    const extension = path.extname(filePath);
    const contentType = MIME_TYPES[extension] || 'application/octet-stream';

 
    const content = await fs.readFile(filePath);

    res.writeHead(200, {
      'Content-Type': contentType
    });

    return res.end(content);

  } catch (err) {

   
    if (err.code === 'ENOENT') {
      try {
        const notFoundPath = path.join(PUBLIC_DIR, '404.html');

        const content = await fs.readFile(notFoundPath);

        res.writeHead(404, {
          'Content-Type': 'text/html; charset=utf-8'
        });

        return res.end(content);

      } catch (error) {
        res.writeHead(404, {
          'Content-Type': 'text/plain; charset=utf-8'
        });

        return res.end('404 - Recurso não encontrado.');
      }
    }

    
    console.error('Erro no servidor:', err);

    res.writeHead(500, {
      'Content-Type': 'text/plain; charset=utf-8'
    });

    return res.end('500 - Erro interno no servidor.');
  }
});

server.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
