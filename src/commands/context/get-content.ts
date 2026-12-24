import { MessageContextMenuCommandInteraction } from 'discord.js';
import type { Command } from '../../types';

const command: Command = {
    name: 'Echo',
    description: 'Echo the target message content',
    category: 'context',
    slash: true,
    prefix: false,
    contextMenu: 'MESSAGE',
    async execute(ctx) {
        const interaction = ctx.interaction;
        const target = interaction instanceof MessageContextMenuCommandInteraction ? interaction.targetMessage : null;
        if (!target) return ctx.reply('Could not read that message.');
        return ctx.send({
            content: `**${ctx.user.tag}**: ${target.content}`.slice(0, 2000),
            allowedMentions: { parse: [] },
        });
    },
};
export default command;
