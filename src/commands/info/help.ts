import {
    ActionRowBuilder,
    ComponentType,
    EmbedBuilder,
    PermissionFlagsBits,
    StringSelectMenuBuilder,
    type Message,
    type StringSelectMenuInteraction,
} from 'discord.js';
import type { Command } from '../../types';
import { config } from '../../libs/config';
import { isOwner } from '../../libs/permissions';
import { embedColors } from '../../libs/embed';

const emojis: Record<string, string> = {
    config: '⚙️',
    developer: '🔧',
    fun: '😅',
    games: '🎮',
    guild: '📫',
    info: 'ℹ️',
    levelling: '⏫',
    moderation: '⚒️',
    owner: '👑',
    search: '🔍',
    user: '👤',
    utility: '📀',
    welcoming: '👋',
};

const command: Command = {
    name: 'help',
    description: 'Show the help menu',
    category: 'Info',
    aliases: ['h'],
    emoji: '❓',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    async execute(ctx) {
        const owner = isOwner(ctx.user.id, config.ownerId);
        const byCategory = new Map<string, Command[]>();
        for (const cmd of ctx.client.commands.values()) {
            const category = cmd.category.toLowerCase();
            if (category === 'owner' && !owner) continue;
            byCategory.set(category, [...(byCategory.get(category) ?? []), cmd]);
        }
        const categories = [...byCategory.entries()].sort(([a], [b]) => a.localeCompare(b));
        const label = (s: string) => s[0]!.toUpperCase() + s.slice(1);
        const color = ctx.guild.members.me?.displayHexColor ?? embedColors.accent;

        const menu = (disabled: boolean) =>
            new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(
                new StringSelectMenuBuilder()
                    .setCustomId('help-menu')
                    .setPlaceholder('Please select a category')
                    .setDisabled(disabled)
                    .addOptions(
                        categories.map(([category]) => ({
                            label: label(category),
                            value: category,
                            description: `Commands from ${label(category)} category`,
                            emoji: emojis[category],
                        })),
                    ),
            );

        const embed = new EmbedBuilder()
            .setTitle('Exxyll Help Desk')
            .setThumbnail(ctx.client.user!.displayAvatarURL({ size: 512 }))
            .setDescription(
                'Please choose a category in the dropdown menu!\n\nFor information about usage, read the docs at https://github.com/azukashi/exxyll',
            )
            .setColor(color);

        const sent = (await ctx.send({ embeds: [embed], components: [menu(false)] })) as Message;
        const collector = sent.createMessageComponentCollector({
            componentType: ComponentType.StringSelect,
            filter: (i: StringSelectMenuInteraction) => i.user.id === ctx.user.id,
            time: 120_000,
        });
        collector.on('collect', async interaction => {
            const category = interaction.values[0]!;
            const commands = byCategory.get(category) ?? [];
            const categoryEmbed = new EmbedBuilder()
                .setTitle(`${emojis[category] ?? ''} ${label(category)} Commands`)
                .setThumbnail(ctx.client.user!.displayAvatarURL({ size: 512 }))
                .setDescription('Here are the list of commands!')
                .setColor(color)
                .addFields(
                    commands.slice(0, 25).map(cmd => ({
                        name: `${cmd.emoji ?? ''} \`${cmd.name}\``,
                        value: cmd.description || 'No description provided',
                        inline: true,
                    })),
                )
                .setTimestamp();
            await interaction.update({ embeds: [categoryEmbed] });
        });
        collector.on('end', () => {
            sent.edit({ components: [menu(true)] }).catch(() => {});
        });
        return sent;
    },
};
export default command;
