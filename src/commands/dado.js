// src/commands/dado.js - Rolar dados
module.exports = {
  name: 'dado',
  aliases: ['roll', 'd', 'dice'],
  description: 'Rola um dado',
  usage: '!dado [lados]',
  examples: ['!dado', '!dado 20', '!d 6'],

  async execute(sock, msg, args) {
    const jid = msg.key.remoteJid;
    const sides = parseInt(args[0]) || 6;
    const result = Math.floor(Math.random() * sides) + 1;

    await sock.sendMessage(jid, {
      text: `🎲 Dado D${sides}: *${result}*`
    }, { quoted: msg });
  }
};
