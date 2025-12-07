// src/bot.js - Bot principal
const {
  default: makeWASocket,
  useMultiFileAuthState,
  fetchLatestBaileysVersion
} = require('@whiskeysockets/baileys');

const P = require('pino');
const qrcode = require('qrcode-terminal');

const config = require('./config');
const logger = require('./utils/logger');
const { loadCommands } = require('./commands');
const { handleMessage } = require('./handlers/messageHandler');

async function startBot() {
  logger.banner();

  // Carregar comandos
  loadCommands();
  console.log('');

  const { state, saveCreds } = await useMultiFileAuthState('auth_info');
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    logger: P({ level: 'silent' }),
    auth: state,
    browser: config.bot.browser
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      logger.info('Escaneie o QR Code:');
      console.log('');
      qrcode.generate(qr, { small: true });
    }

    if (connection === 'open') {
      logger.success('Conectado ao WhatsApp!');
      logger.info(`Use ${config.bot.prefix}help para ver os comandos`);
      console.log('');
    }

    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode;
      logger.error(`Desconectado (código: ${code})`);

      if (code !== 401) {
        logger.info('Reconectando em 5s...');
        setTimeout(() => startBot(), 5000);
      } else {
        logger.warn('Sessão expirada. Delete auth_info e rode novamente.');
      }
    }
  });

  sock.ev.on('messages.upsert', async (upsert) => {
    const msg = upsert.messages?.[0];
    if (!msg) return;
    if (upsert.type !== 'notify') return;
    if (msg.key.fromMe) return;
    if (msg.key.remoteJid === 'status@broadcast') return;

    await handleMessage(sock, msg);
  });
}

module.exports = { startBot };
