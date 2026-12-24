import { Colors, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import { isOwner } from '../../libs/permissions';
import { config } from '../../libs/config';

const command: Command = {
    name: 'restart',
    description: 'Restart the client',
    category: 'Owner',
    aliases: ['reboot'],
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    slash: false,
    prefix: true,
    async execute(ctx) {
        if (!isOwner(ctx.user.id, config.ownerId)) return;
        await ctx.send({
            embeds: [
                new EmbedBuilder()
                    .setTitle('✅ Successfully rebooted!')
                    .setThumbnail(ctx.client.user!.displayAvatarURL({ size: 512 }))
                    .setDescription(
                        `The client will exit with code 1 and restart automatically under the process manager.\n\nLoaded commands: ${ctx.client.commands.size}`,
                    )
                    .setColor(Colors.Green)
                    .setFooter({ text: `Restarted by ${ctx.user.username}` })
                    .setTimestamp(),
            ],
        });
        const logChannelId = config.restartLogChannelId;
        if (logChannelId) {
            const logChannel = ctx.client.channels.cache.get(logChannelId);
            if (logChannel?.isTextBased() && !logChannel.isDMBased()) {
                await logChannel
                    .send({
                        embeds: [
                            new EmbedBuilder()
                                .setTitle('Client Restarted')
                                .setThumbnail(ctx.user.displayAvatarURL({ size: 512 }))
                                .setDescription(`**Actioned by**: ${ctx.user.tag}`)
                                .setColor(Colors.Green)
                                .setTimestamp(),
                        ],
                    })
                    .catch(() => {});
            }
        }
        process.exit(1);
    },
};
export default command;
