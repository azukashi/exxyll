import { ApplicationCommandOptionType, Colors, EmbedBuilder, PermissionFlagsBits, WebhookClient } from 'discord.js';
import type { Command } from '../../types';
import { textOption } from '../../libs/context';
import { config } from '../../libs/config';
import { logError, withTimeout } from '../../libs/log';

const command: Command = {
    name: 'suggest',
    description: 'Suggest a feature to the developers',
    category: 'Developer',
    emoji: '❔',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    options: [
        {
            type: ApplicationCommandOptionType.String,
            name: 'suggestion',
            description: 'Your suggestion',
            required: true,
        },
    ],
    async execute(ctx) {
        const query = textOption(ctx, 'suggestion').trim();
        if (!query) return ctx.reply('Please specify a suggestion!');
        const webhookUrl = config.suggestWebhookUrl;
        if (!webhookUrl) return ctx.reply('Suggestions are not configured right now.');
        const embed = new EmbedBuilder()
            .setAuthor({ name: ctx.user.tag, iconURL: ctx.user.displayAvatarURL() })
            .addFields(
                { name: 'Suggestion', value: query.slice(0, 1024) },
                { name: 'Sent from', value: ctx.guild.name },
            )
            .setColor(Colors.Blue)
            .setTimestamp();
        const webhook = new WebhookClient({ url: webhookUrl });
        try {
            await withTimeout(
                webhook.send({
                    username: ctx.user.tag,
                    avatarURL: ctx.user.displayAvatarURL({ size: 1024 }),
                    embeds: [embed],
                }),
            );
        } catch (err) {
            logError('suggest', err, { guild: ctx.guild.id, user: ctx.user.id });
            return ctx.reply('Your suggestion could not be delivered. Please try again later.');
        } finally {
            webhook.destroy();
        }
        const thanks = new EmbedBuilder()
            .setTitle(':white_check_mark: Thanks for your suggestion!')
            .setDescription(
                `Hey <@${ctx.user.id}>, thanks for your suggestion! It has been sent to the Exxyll development server.`,
            )
            .setColor('#00FF00')
            .setTimestamp();
        return ctx.send({ embeds: [thanks] });
    },
};
export default command;
