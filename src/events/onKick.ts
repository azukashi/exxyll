import { EmbedBuilder, Events } from 'discord.js';
import type { ExxyllClient } from '../types';
import { Prefix } from '../models/Prefix';
import { embedColors } from '../libs/embed';
import { config } from '../libs/config';

export const register = (client: ExxyllClient): void => {
    const logChannelId = config.logChannelId;

    client.on(Events.GuildDelete, async guild => {
        const data = await Prefix.findOne({ Guild: guild.id })
            .lean()
            .catch(() => null);
        if (!data) return;
        await Prefix.deleteOne({ Guild: guild.id });
        console.log(`Deleted ${guild.name} data.`);

        const logChannel = client.channels.cache.get(logChannelId);
        if (!logChannel?.isTextBased() || !('send' in logChannel)) return;
        const owner = await guild.fetchOwner().catch(() => null);
        const embed = new EmbedBuilder()
            .setTitle('Kicked from 1 Guild')
            .setThumbnail(guild.iconURL({ size: 512 }))
            .addFields([
                { name: 'Guild name', value: guild.name },
                { name: 'Guild owner', value: owner ? `${owner.user}` : 'Unknown' },
                { name: 'Guild members', value: String(guild.memberCount) },
                {
                    name: 'Creation date',
                    value: new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(
                        guild.createdAt,
                    ),
                },
            ])
            .setColor(embedColors.error)
            .setFooter({ text: 'Log Message' })
            .setTimestamp();
        await logChannel.send({ embeds: [embed] }).catch(err => console.error(err));
    });
};

export default register;
