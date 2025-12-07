// index.js - Entrada principal
const { startBot } = require('./src/bot');

startBot().catch((err) => {
  console.error('Erro fatal:', err);
  process.exit(1);
});
