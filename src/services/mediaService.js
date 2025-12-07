// src/services/mediaService.js - Serviço de mídia
const { downloadMediaMessage } = require('@whiskeysockets/baileys');
const P = require('pino');

/**
 * Baixa mídia de uma mensagem
 */
async function downloadMedia(sock, msg, content) {
  const buffer = await downloadMediaMessage(
    { ...msg, message: content },
    'buffer',
    {},
    {
      logger: P({ level: 'silent' }),
      reuploadRequest: sock.updateMediaMessage.bind(sock)
    }
  );

  return buffer;
}

module.exports = {
  downloadMedia
};
