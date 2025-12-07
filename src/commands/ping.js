// src/commands/ping.js - Comando simples de exemplo
module.exports = {
  name: 'ping',
  aliases: ['p', 'teste'],
  description: 'Verifica se o bot está online',
  usage: '!ping',

  async execute(sock, msg) {
    const jid = msg.key.remoteJid;
    const start = Date.now();

    await sock.sendMessage(jid, { text: '🏓 Pong!' }, { quoted: msg });

    const latency = Date.now() - start;
    await sock.sendMessage(jid, { text: `⚡ Latência: ${latency}ms` });
  }
};
