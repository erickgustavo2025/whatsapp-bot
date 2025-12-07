// src/commands/index.js - Carregador de comandos
const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger');

const commands = new Map();

/**
 * Carrega todos os comandos da pasta
 */
function loadCommands() {
  const commandsPath = __dirname;
  const files = fs.readdirSync(commandsPath).filter(f => 
    f.endsWith('.js') && f !== 'index.js'
  );

  for (const file of files) {
    try {
      const command = require(path.join(commandsPath, file));
      
      // Registra o comando principal
      if (command.name) {
        commands.set(command.name, command);
        logger.info(`Comando carregado: !${command.name}`);
      }

      // Registra aliases
      if (command.aliases) {
        for (const alias of command.aliases) {
          commands.set(alias, command);
        }
      }
    } catch (err) {
      logger.error(`Erro ao carregar ${file}:`, err.message);
    }
  }

  logger.success(`${commands.size} comandos carregados!`);
}

/**
 * Busca um comando pelo nome
 */
function getCommand(name) {
  return commands.get(name.toLowerCase());
}

/**
 * Lista todos os comandos únicos
 */
function getAllCommands() {
  const unique = new Map();
  for (const [name, cmd] of commands) {
    if (!unique.has(cmd.name)) {
      unique.set(cmd.name, cmd);
    }
  }
  return Array.from(unique.values());
}

module.exports = {
  loadCommands,
  getCommand,
  getAllCommands
};
