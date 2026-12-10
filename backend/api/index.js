const loaded = require('../dist/vercel.js');
const app = loaded && loaded.default ? loaded.default : loaded;

module.exports = function handler(req, res) {
  if (typeof req.url === 'string') {
    const parsed = new URL(req.url, 'http://localhost');
    if (parsed.pathname === '/api/index' && parsed.searchParams.has('__path')) {
      const targetPath = (parsed.searchParams.get('__path') || '').replace(/^\/+/, '');
      parsed.searchParams.delete('__path');
      const qs = parsed.searchParams.toString();
      req.url = `/api/${targetPath}${qs ? `?${qs}` : ''}`;
    }
  }
  return app(req, res);
};
