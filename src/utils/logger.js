// src/utils/logger.js - Logs bonitinhos
const config = require('../config');

const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function timestamp() {
  return new Date().toLocaleTimeString('pt-BR');
}

const logger = {
  info: (msg, ...args) => {
    console.log(`${colors.blue}[${timestamp()}]${colors.reset} ${msg}`, ...args);
  },

  success: (msg, ...args) => {
    console.log(`${colors.green}[${timestamp()}] ✓${colors.reset} ${msg}`, ...args);
  },

  warn: (msg, ...args) => {
    console.log(`${colors.yellow}[${timestamp()}] ⚠${colors.reset} ${msg}`, ...args);
  },

  error: (msg, ...args) => {
    console.log(`${colors.red}[${timestamp()}] ✗${colors.reset} ${msg}`, ...args);
  },

  command: (cmd, user) => {
    console.log(`${colors.magenta}[${timestamp()}]${colors.reset} ${colors.cyan}!${cmd}${colors.reset} de ${user}`);
  },

  divider: () => {
    console.log('─'.repeat(50));
  },

  banner: () => {
    console.log(`
${colors.green}╔════════════════════════════════════╗
║   ${config.bot.name} v${config.bot.version}            
║   Imagem: max ${config.sticker.maxImageSizeKB}KB               
║   Animada: max ${config.sticker.maxVideoDuration}s / ${config.sticker.maxVideoSizeKB}KB        
╚════════════════════════════════════╝${colors.reset}
    `);
  }
};

module.exports = logger;
