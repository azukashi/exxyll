import { AttachmentBuilder, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { exec } from 'node:child_process';
import { promisify } from 'node:util';
import type { Command } from '../../types';
import { isOwner } from '../../libs/permissions';
import { config } from '../../libs/config';

const run = promisify(exec);

const command: Command = {
    name: 'terminal',
    description: 'Execute a terminal command',
    category: 'Owner',
    aliases: ['sh', 'bash', 'zsh'],
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    slash: false,
    prefix: true,
    async execute(ctx) {
        if (!isOwner(ctx.user.id, config.ownerId)) return;
        const commandText = ctx.args.join(' ');
        if (!commandText) return ctx.reply('Please specify a command to execute!');
        try {
            const { stdout, stderr } = await run(commandText, { timeout: 30_000, maxBuffer: 1024 * 1024 });
            const output = [stdout, stderr].filter(Boolean).join('\n') || '(no output)';
            if (output.length > 1900) {
                return ctx.send({
                    files: [new AttachmentBuilder(Buffer.from(output), { name: 'terminal-output.txt' })],
                });
            }
            return ctx.send({
                embeds: [
                    new EmbedBuilder()
                        .setTitle('Terminal - GNU Bash')
                        .setDescription(`\`\`\`js\n${output}\`\`\``)
                        .setFooter({ text: `GNU Bash - Actioned by ${ctx.user.tag}` })
                        .setColor('#800080'),
                ],
            });
        } catch (err) {
            const output = err instanceof Error ? err.message : String(err);
            return ctx.send({ content: `\`\`\`\n${output.slice(0, 1900)}\n\`\`\``, allowedMentions: { parse: [] } });
        }
    },
};
export default command;
