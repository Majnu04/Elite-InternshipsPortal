const loaded = require('./dist/vercel.js');

module.exports = loaded && loaded.default ? loaded.default : loaded;
