import { Colors, EmbedBuilder, Events } from 'discord.js';
import type { ExxyllClient } from '../types';
import { WelcomeChannel } from '../models/WelcomeChannel';

export const register = (client: ExxyllClient): void => {
    client.on(Events.GuildMemberAdd, async member => {
        const data = await WelcomeChannel.findOne({ Guild: member.guild.id })
            .lean()
            .catch(() => null);
        if (!data) return;
        const channel = member.guild.channels.cache.get(data.Channel);
        if (!channel?.isTextBased() || !('send' in channel)) return;
        try {
            await channel.send({
                embeds: [
                    new EmbedBuilder()
                        .setTitle('New member!')
                        .setThumbnail(member.user.displayAvatarURL({ size: 1024 }))
                        .setDescription(`Hello <@${member.user.id}>, welcome to **${member.guild.name}**!`)
                        .setFooter({ text: `${member.guild.memberCount} members` })
                        .setColor(Colors.Blue)
                        .setTimestamp(),
                ],
            });
        } catch (err) {
            console.error(err);
        }
    });
};

export default register;
