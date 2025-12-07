// src/handlers/messageHandler.js - Processa mensagens
const logger = require('../utils/logger');
const messageUtils = require('../utils/messageUtils');
const { getCommand } = require('../commands');

/**
 * Processa uma mensagem recebida
 */
async function handleMessage(sock, msg) {
  // Extrair conteúdo
  const content = messageUtils.extractContent(msg);
  if (!content) return;

  // Extrair texto e fazer parse do comando
  const text = messageUtils.extractText(content);
  const parsed = messageUtils.parseCommand(text);

  // Se não for comando, ignorar
  if (!parsed) return;

  // Buscar comando
  const command = getCommand(parsed.command);
  if (!command) return;

  // Log
  const sender = messageUtils.getSender(msg);
  logger.divider();
  logger.command(parsed.command, sender);

  try {
    // Executar comando
    await command.execute(sock, msg, parsed.args, content);

  } catch (err) {
    logger.error(`Erro no comando !${parsed.command}:`, err.message);

    // Tentar avisar usuário
    try {
      await sock.sendMessage(msg.key.remoteJid, {
        text: `❌ Erro: ${err.message}`
      }, { quoted: msg });
    } catch {}
  }
}

module.exports = { handleMessage };
