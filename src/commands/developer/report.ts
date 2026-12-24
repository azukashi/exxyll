import { ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import { embedColors } from '../../libs/embed';
import { textOption } from '../../libs/context';
import { config } from '../../libs/config';

const command: Command = {
    name: 'report',
    description: 'Report a bug or something to the developers',
    category: 'Developer',
    emoji: '❗',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    options: [
        {
            type: ApplicationCommandOptionType.String,
            name: 'details',
            description: 'Details of the bug',
            required: true,
        },
    ],
    async execute(ctx) {
        const query = textOption(ctx, 'details').trim();
        if (!query) return ctx.reply('Please describe the bug!');
        const owner = await ctx.client.users.fetch(config.ownerId).catch(() => null);
        const bug = new EmbedBuilder()
            .setTitle('New bug reported!')
            .setThumbnail(ctx.user.displayAvatarURL())
            .addFields(
                { name: 'Bug details', value: query.slice(0, 1024) },
                { name: 'Reported by', value: `${ctx.user.tag} from **${ctx.guild.name}** (${ctx.user.id})` },
            )
            .setColor(embedColors.error)
            .setTimestamp();
        const sent = owner
            ? await owner
                  .send({ embeds: [bug] })
                  .then(() => true)
                  .catch(() => false)
            : false;
        if (!sent) return ctx.reply('Your report could not be delivered. Please try again later.');
        const thanks = new EmbedBuilder()
            .setTitle('Thanks for reporting this incident!')
            .setDescription(
                `<@${ctx.user.id}>, sorry for the inconvenience, and thanks for reporting the issue!\nYour report is now being reviewed by our staff.`,
            )
            .setColor(embedColors.error)
            .setTimestamp();
        return ctx.send({ embeds: [thanks] });
    },
};
export default command;
