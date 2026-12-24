import { ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import { embedColors } from '../../libs/embed';

const command: Command = {
    name: 'lockdown',
    description: 'Lock down or unlock the server for the @everyone role',
    category: 'Moderation',
    aliases: ['lock-server'],
    emoji: '🔒',
    userPermissions: [PermissionFlagsBits.ManageGuild, PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.ManageRoles, PermissionFlagsBits.SendMessages],
    options: [
        {
            type: ApplicationCommandOptionType.Boolean,
            name: 'lock',
            description: 'True to lock the server, false to unlock it',
            required: true,
        },
    ],
    async execute(ctx) {
        const option = ctx.options.get('lock');
        const query = typeof option === 'boolean' ? String(option) : ctx.args[0]?.toLowerCase();
        if (query !== 'true' && query !== 'false') {
            const embed = new EmbedBuilder()
                .setTitle('Lockdown Server')
                .setDescription('Lock down your server to avoid spamming and flooding, for the `@everyone` role.')
                .setThumbnail(ctx.guild.iconURL({ extension: 'png', size: 512 }))
                .addFields(
                    { name: 'Available options', value: '`true` locks the server\n`false` unlocks it' },
                    { name: 'Usage', value: '`lockdown true` or `lockdown false`' },
                )
                .setFooter({
                    text: ctx.user.tag,
                    iconURL: ctx.user.displayAvatarURL({ extension: 'png' }),
                })
                .setColor(embedColors.danger)
                .setTimestamp();
            return ctx.send({ embeds: [embed] });
        }
        const role = ctx.guild.roles.everyone;
        const permissions =
            query === 'true'
                ? role.permissions.remove(PermissionFlagsBits.SendMessages)
                : role.permissions.add(PermissionFlagsBits.SendMessages);
        try {
            await role.edit({ permissions });
        } catch (err) {
            console.log(err);
            return ctx.reply('I could not change the @everyone role. Check my role position and permissions.');
        }
        return ctx.send(
            query === 'true' ? 'Server is now locked down for the `@everyone` role.' : 'Server is now unlocked.',
        );
    },
};

export default command;
