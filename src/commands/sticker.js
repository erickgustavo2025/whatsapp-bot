// src/commands/sticker.js - Comando de figurinha
const config = require('../config');
const logger = require('../utils/logger');
const messageUtils = require('../utils/messageUtils');
const mediaService = require('../services/mediaService');
const stickerService = require('../services/stickerService');

module.exports = {
  name: 'sticker',
  aliases: ['s', 'figurinha', 'fig', 'meme'],
  description: 'Transforma imagem/vídeo/GIF em figurinha',
  usage: '!s [preset]',
  examples: ['!s', '!s wide', '!s tall', '!s w=2 h=0.5'],

  /**
   * Executa o comando
   */
  async execute(sock, msg, args, content) {
    const jid = msg.key.remoteJid;

    // Verificar mídia
    const mediaType = messageUtils.getMediaType(content);

    if (!mediaType || !['image', 'video', 'gif'].includes(mediaType)) {
      const presetList = Object.entries(config.sticker.presets)
        .map(([name, p]) => `• *${name}* - ${p.description}`)
        .join('\n');

      await sock.sendMessage(jid, {
        text: `📷 *Envie uma imagem, vídeo ou GIF com o comando!*\n\n` +
              `*Uso:* !s [preset]\n\n` +
              `*Presets:*\n${presetList}\n\n` +
              `*Personalizado:* !s w=1.5 h=0.8`
      }, { quoted: msg });
      return;
    }

    // Descobrir preset
    let presetName = 'normal';

    // Checar se algum arg é um preset
    for (const arg of args) {
      if (config.sticker.presets[arg]) {
        presetName = arg;
        break;
      }
    }

    // Checar parâmetros manuais
    let w = 1, h = 1;
    for (const arg of args) {
      const matchW = arg.match(/^w[:=]([\d.]+)$/);
      const matchH = arg.match(/^h[:=]([\d.]+)$/);
      if (matchW) w = parseFloat(matchW[1]);
      if (matchH) h = parseFloat(matchH[1]);
    }

    if (w !== 1 || h !== 1) {
      w = Math.max(0.2, Math.min(3, w));
      h = Math.max(0.2, Math.min(3, h));
      config.sticker.presets._custom = { w, h, description: 'Personalizado' };
      presetName = '_custom';
    }

    logger.info(`Preset: ${presetName}`);

    // Baixar mídia
    logger.info('Baixando mídia...');
    const buffer = await mediaService.downloadMedia(sock, msg, content);
    logger.info(`Baixado: ${(buffer.length / 1024).toFixed(0)}KB`);

    // Criar sticker
    let stickerBuffer;

    if (mediaType === 'image') {
      logger.info('Criando figurinha estática...');
      stickerBuffer = await stickerService.createImageSticker(buffer, presetName);
    } else {
      logger.info('Criando figurinha animada...');
      const ext = mediaType === 'gif' ? 'gif' : 'mp4';
      stickerBuffer = await stickerService.createAnimatedSticker(buffer, presetName, ext);
    }

    // Enviar
    logger.info('Enviando...');
    await sock.sendMessage(jid, { sticker: stickerBuffer }, { quoted: msg });
    logger.success('Figurinha enviada!');
  }
};
