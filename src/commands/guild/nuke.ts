import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import { embedColors } from '../../libs/embed';

const command: Command = {
    name: 'nuke',
    description: 'Nuke this channel',
    category: 'Guild',
    aliases: ['nuclear'],
    emoji: '💣',
    userPermissions: [PermissionFlagsBits.ManageChannels],
    botPermissions: [PermissionFlagsBits.ManageChannels],
    async execute(ctx) {
        const channel = ctx.channel;
        if (!('clone' in channel) || !('position' in channel)) {
            return ctx.reply('This channel cannot be nuked.');
        }
        try {
            const clone = await channel.clone();
            if ('parentId' in channel && 'setParent' in clone) await clone.setParent(channel.parentId);
            if ('setPosition' in clone) await clone.setPosition(channel.position);
            await channel.delete();
            const embed = new EmbedBuilder()
                .setTitle('This channel has been nuked.')
                .setColor(embedColors.danger)
                .setFooter({ text: `Action performed by ${ctx.user.tag}` });
            const sent = await clone.send({ embeds: [embed] });
            setTimeout(() => sent.delete().catch(() => {}), 7000);
        } catch (err) {
            console.log(err);
            return ctx.reply('I could not nuke this channel. Check my permissions.').catch(() => {});
        }
    },
};

export default command;
