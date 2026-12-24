import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import { embedColors } from '../../libs/embed';
import { config } from '../../libs/config';

const command: Command = {
    name: 'ownerinfo',
    description: 'Returns information about the Exxyll owner',
    category: 'Info',
    emoji: '👑',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    async execute(ctx) {
        const ownerId = config.ownerId;
        const owner = await ctx.client.users.fetch(ownerId).catch(() => null);
        if (!owner) return ctx.reply('Owner information is unavailable right now.');
        const embed = new EmbedBuilder()
            .setTitle('👑 Owner Info')
            .setThumbnail(owner.displayAvatarURL())
            .addFields(
                { name: 'Name', value: owner.username },
                { name: 'Discord tag', value: owner.tag },
                { name: 'Working on', value: 'Bot development, maintenance, code review' },
                { name: 'GitHub', value: '[azukashi](https://github.com/azukashi)' },
            )
            .setColor(owner.hexAccentColor ?? embedColors.accent);
        return ctx.send({ embeds: [embed] });
    },
};
export default command;
