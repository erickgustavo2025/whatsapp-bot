// src/services/stickerService.js - Serviço de criação de stickers
const { tmpdir } = require('os');
const path = require('path');
const fs = require('fs').promises;
const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);

const config = require('../config');
const logger = require('../utils/logger');

/**
 * Obtém duração de um vídeo
 */
async function getVideoDuration(filePath) {
  try {
    const cmd = `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${filePath}"`;
    const { stdout } = await execAsync(cmd);
    return parseFloat(stdout.trim()) || 0;
  } catch {
    return 0;
  }
}

/**
 * Cria sticker de imagem
 */
async function createImageSticker(imageBuffer, presetName = 'normal') {
  const preset = config.sticker.presets[presetName] || config.sticker.presets.normal;

  const tmpDir = await fs.mkdtemp(path.join(tmpdir(), 'stk-'));
  const inputFile = path.join(tmpDir, 'in.jpg');
  const outputFile = path.join(tmpDir, 'out.webp');

  try {
    await fs.writeFile(inputFile, imageBuffer);

    const scaleW = Math.round(512 * preset.w);
    const scaleH = Math.round(512 * preset.h);
    const vf = `scale=${scaleW}:${scaleH},scale=512:512:force_original_aspect_ratio=increase,crop=512:512`;

    const qualities = [90, 75, 60, 45, 30, 20];

    for (const q of qualities) {
      const cmd = `ffmpeg -y -i "${inputFile}" -vf "${vf}" -vcodec libwebp -quality ${q} -preset default -an -vsync 0 "${outputFile}"`;
      await execAsync(cmd);

      const result = await fs.readFile(outputFile);
      const sizeKB = result.length / 1024;

      logger.info(`Qualidade ${q}: ${sizeKB.toFixed(0)}KB`);

      if (sizeKB <= config.sticker.maxImageSizeKB) {
        return result;
      }
    }

    return await fs.readFile(outputFile);

  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}

/**
 * Cria sticker animado
 */
async function createAnimatedSticker(videoBuffer, presetName = 'normal', ext = 'mp4') {
  const preset = config.sticker.presets[presetName] || config.sticker.presets.normal;

  const tmpDir = await fs.mkdtemp(path.join(tmpdir(), 'stk-'));
  const inputFile = path.join(tmpDir, `in.${ext}`);
  const outputFile = path.join(tmpDir, 'out.webp');

  try {
    await fs.writeFile(inputFile, videoBuffer);

    const duration = await getVideoDuration(inputFile);
    logger.info(`Duração: ${duration.toFixed(2)}s`);

    let speed = 1;
    if (duration > config.sticker.maxVideoDuration) {
      speed = duration / config.sticker.maxVideoDuration;
      logger.info(`Acelerando ${speed.toFixed(2)}x`);
    }

    const scaleW = Math.round(512 * preset.w);
    const scaleH = Math.round(512 * preset.h);

    const buildVf = (fps) => [
      `setpts=PTS/${speed}`,
      `scale=${scaleW}:${scaleH}`,
      `scale=512:512:force_original_aspect_ratio=increase`,
      `crop=512:512`,
      `fps=${fps}`
    ].join(',');

    const qualities = [60, 45, 35, 25, 15];

    for (const q of qualities) {
      const vf = buildVf(config.sticker.videoFPS);
      const cmd = `ffmpeg -y -i "${inputFile}" -vf "${vf}" -vcodec libwebp -lossless 0 -compression_level 6 -q:v ${q} -loop 0 -preset default -an -vsync 0 -t ${config.sticker.maxVideoDuration} "${outputFile}"`;

      await execAsync(cmd);

      const result = await fs.readFile(outputFile);
      const sizeKB = result.length / 1024;

      logger.info(`Qualidade ${q}: ${sizeKB.toFixed(0)}KB`);

      if (sizeKB <= config.sticker.maxVideoSizeKB) {
        return result;
      }
    }

    // Tentar com FPS menor
    const vfLow = buildVf(10);
    const cmdLow = `ffmpeg -y -i "${inputFile}" -vf "${vfLow}" -vcodec libwebp -lossless 0 -compression_level 6 -q:v 15 -loop 0 -preset default -an -vsync 0 -t ${config.sticker.maxVideoDuration} "${outputFile}"`;

    await execAsync(cmdLow);
    return await fs.readFile(outputFile);

  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}

module.exports = {
  createImageSticker,
  createAnimatedSticker
};
