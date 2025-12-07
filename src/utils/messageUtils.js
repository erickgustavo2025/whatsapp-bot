// src/utils/messageUtils.js - Utilitários de mensagem
const config = require('../config');

/**
 * Desembrulha mensagens do WhatsApp
 */
function extractContent(msg) {
  let content = msg.message;
  if (!content) return null;

  const wrappers = [
    'ephemeralMessage',
    'viewOnceMessage',
    'viewOnceMessageV2',
    'viewOnceMessageV2Extension',
    'documentWithCaptionMessage'
  ];

  for (let i = 0; i < 5; i++) {
    let unwrapped = false;
    for (const wrapper of wrappers) {
      if (content[wrapper]?.message) {
        content = content[wrapper].message;
        unwrapped = true;
        break;
      }
    }
    if (!unwrapped) break;
  }

  return content;
}

/**
 * Extrai texto de uma mensagem
 */
function extractText(content) {
  if (!content) return '';

  const sources = [
    content.conversation,
    content.extendedTextMessage?.text,
    content.imageMessage?.caption,
    content.videoMessage?.caption,
    content.documentMessage?.caption,
    content.documentWithCaptionMessage?.message?.documentMessage?.caption
  ];

  for (const src of sources) {
    if (src && typeof src === 'string' && src.trim()) {
      return src.trim();
    }
  }

  return '';
}

/**
 * Detecta tipo de mídia
 */
function getMediaType(content) {
  if (!content) return null;

  if (content.imageMessage) return 'image';
  if (content.videoMessage?.gifPlayback) return 'gif';
  if (content.videoMessage) return 'video';
  if (content.stickerMessage) return 'sticker';

  return null;
}

/**
 * Faz parse do comando
 * Retorna: { command: 'sticker', args: ['wide'], fullArgs: 'wide' } ou null
 */
function parseCommand(text) {
  if (!text) return null;

  const prefix = config.bot.prefix;
  const lower = text.toLowerCase().trim();

  if (!lower.startsWith(prefix)) return null;

  // Remove o prefixo e divide em partes
  const withoutPrefix = lower.slice(prefix.length);
  const parts = withoutPrefix.split(/\s+/).filter(Boolean);

  if (parts.length === 0) return null;

  return {
    command: parts[0],
    args: parts.slice(1),
    fullArgs: parts.slice(1).join(' ')
  };
}

/**
 * Pega número do remetente
 */
function getSender(msg) {
  return msg.key.remoteJid?.replace('@s.whatsapp.net', '').replace('@g.us', '') || 'desconhecido';
}

/**
 * Verifica se é grupo
 */
function isGroup(msg) {
  return msg.key.remoteJid?.endsWith('@g.us') || false;
}

module.exports = {
  extractContent,
  extractText,
  getMediaType,
  parseCommand,
  getSender,
  isGroup
};
