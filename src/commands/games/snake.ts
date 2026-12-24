import { PermissionFlagsBits, type ColorResolvable, type Message } from 'discord.js';
import type { Command } from '../../types';

const SnakeGame = require('snakecord') as new (options: {
    title: string;
    color: ColorResolvable;
    timestamp: boolean;
    gameOverTitle: string;
}) => { newGame(message: Message): void };

const command: Command = {
    name: 'snake',
    aliases: ['snakecord'],
    description: 'Play snake game',
    category: 'Games',
    emoji: '🐍',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    slash: false,
    async execute(ctx) {
        if (!ctx.message) return ctx.reply('This command only works with the prefix.');
        const snakeGame = new SnakeGame({
            title: 'Snake Game',
            color: 'Blue',
            timestamp: false,
            gameOverTitle: 'Game Over!',
        });
        snakeGame.newGame(ctx.message);
    },
};

export default command;
