// src/commands/help.js - Comando de ajuda
const config = require('../config');
const { getAllCommands } = require('./index');

module.exports = {
  name: 'help',
  aliases: ['h', 'menu', 'ajuda', 'comandos'],
  description: 'Mostra todos os comandos disponíveis',
  usage: '!help [comando]',

  async execute(sock, msg, args) {
    const jid = msg.key.remoteJid;

    // Se pediu ajuda de um comando específico
    if (args.length > 0) {
      const { getCommand } = require('./index');
      const cmd = getCommand(args[0]);

      if (cmd) {
        let text = `📖 *Comando: !${cmd.name}*\n\n`;
        text += `📝 ${cmd.description}\n\n`;
        text += `*Uso:* ${cmd.usage}\n`;
        
        if (cmd.aliases?.length > 0) {
          text += `*Aliases:* ${cmd.aliases.map(a => '!' + a).join(', ')}\n`;
        }

        if (cmd.examples?.length > 0) {
          text += `\n*Exemplos:*\n${cmd.examples.map(e => '• ' + e).join('\n')}`;
        }

        await sock.sendMessage(jid, { text }, { quoted: msg });
        return;
      }
    }

    // Menu geral
    const commands = getAllCommands();

    let text = `🤖 *${config.bot.name} v${config.bot.version}*\n\n`;
    text += `📋 *Comandos Disponíveis:*\n\n`;

    for (const cmd of commands) {
      const aliases = cmd.aliases?.length > 0 
        ? ` (${cmd.aliases.map(a => '!' + a).join(', ')})` 
        : '';
      text += `• *!${cmd.name}*${aliases}\n  ${cmd.description}\n\n`;
    }

    text += `\n💡 Use *!help [comando]* para mais detalhes`;

    await sock.sendMessage(jid, { text }, { quoted: msg });
  }
};
