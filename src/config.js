// src/config.js - Configurações centralizadas
module.exports = {
  // Bot
  bot: {
    name: 'Sticker Bot',
    version: '4.0.0',
    prefix: '!',
    browser: ['Sticker Bot', 'Chrome', '120.0']
  },

  // Limites de sticker
  sticker: {
    maxImageSizeKB: 100,
    maxVideoSizeKB: 500,
    maxVideoDuration: 10,
    videoFPS: 15,
    
    // Presets de distorção
    presets: {
      normal:    { w: 1.0, h: 1.0, description: 'Sem distorção' },
      wide:      { w: 2.0, h: 0.7, description: 'Larga (Wide Putin)' },
      tall:      { w: 0.6, h: 1.8, description: 'Alta e fina' },
      squish:    { w: 1.2, h: 0.4, description: 'Achatada' },
      chonk:     { w: 1.6, h: 0.9, description: 'Gordinha' },
      cursed:    { w: 2.5, h: 0.5, description: 'Amaldiçoada' },
      ultrawide: { w: 3.0, h: 0.5, description: 'Ultra larga' },
      slim:      { w: 0.4, h: 1.5, description: 'Magra' },
      mini:      { w: 0.5, h: 0.5, description: 'Miniatura' }
    }
  },

  // Mensagens
  messages: {
    error: '❌ Erro: {error}',
    noMedia: '📷 Envie uma imagem, vídeo ou GIF junto com o comando!',
    processing: '⏳ Processando...',
    success: '✅ Figurinha criada!'
  }
};
