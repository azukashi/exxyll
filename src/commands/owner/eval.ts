import { AttachmentBuilder, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { inspect } from 'node:util';
import type { Command } from '../../types';
import { isOwner } from '../../libs/permissions';
import { config } from '../../libs/config';
import { embedColors } from '../../libs/embed';

const command: Command = {
    name: 'eval',
    description: 'Evaluate given code',
    category: 'Owner',
    aliases: ['evaluate'],
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    slash: false,
    prefix: true,
    async execute(ctx) {
        if (!isOwner(ctx.user.id, config.ownerId)) return;
        const code = ctx.args.join(' ');
        if (!code) return ctx.reply('Please provide some code to evaluate!');
        const { client, guild, channel, user, member, message } = ctx;
        void client;
        void guild;
        void channel;
        void user;
        void member;
        void message;
        try {
            const result: unknown = await eval(code);
            const output = typeof result === 'string' ? result : inspect(result);
            if (output.length > 1900) {
                return ctx.send({ files: [new AttachmentBuilder(Buffer.from(output), { name: 'eval-output.txt' })] });
            }
            return ctx.send({
                embeds: [
                    new EmbedBuilder()
                        .setColor('#00FF00')
                        .setTitle('✅ | 200 : Success')
                        .setDescription(`Result\n\`\`\`yml\n${output}\n\`\`\``)
                        .setFooter({ text: `Evaluated by : ${ctx.user.tag}` }),
                ],
            });
        } catch (err) {
            return ctx.send({
                embeds: [
                    new EmbedBuilder()
                        .setTitle('Evaluation failed')
                        .setDescription(`Error Logs\n\`\`\`yml\n${String(err).slice(0, 1900)}\n\`\`\``)
                        .setColor(embedColors.error)
                        .setFooter({ text: `Evaluated by : ${ctx.user.tag}` }),
                ],
            });
        }
    },
};
export default command;
