import { ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';

const command: Command = {
    name: 'roleinfo',
    description: 'Show information about a role',
    category: 'Guild',
    aliases: ['roleinf'],
    emoji: '<:role:863214921574907915>',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    options: [
        {
            type: ApplicationCommandOptionType.Role,
            name: 'role',
            description: 'Role to show information about',
            required: true,
        },
    ],
    async execute(ctx) {
        const roleId = ctx.options.get('role');
        const role =
            ctx.message?.mentions.roles.first() ??
            ctx.guild.roles.cache.get(typeof roleId === 'string' ? roleId : (ctx.args[0] ?? ''));
        if (!role) return ctx.reply('Please mention a role or paste a role ID.');

        const embed = new EmbedBuilder()
            .setTitle(`🧻 Role Information for ${role.name}`)
            .setColor('#800080')
            .setThumbnail(ctx.guild.iconURL({ extension: 'png', size: 512 }))
            .addFields(
                { name: 'Role ID', value: role.id },
                { name: 'Role position', value: String(role.rawPosition) },
                { name: 'Role color', value: role.hexColor },
                { name: 'Users', value: String(role.members.size) },
                { name: 'Mentionable', value: role.mentionable ? 'Yes' : 'No' },
                { name: 'Hoisted', value: role.hoist ? 'Yes' : 'No' },
                { name: 'Created', value: `<t:${Math.floor(role.createdTimestamp / 1000)}:F>` },
            )
            .setFooter({ text: ctx.user.tag })
            .setTimestamp();
        return ctx.send({ embeds: [embed] });
    },
};

export default command;
