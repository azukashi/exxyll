import { ApplicationCommandOptionType, Colors, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import translate from '@iamtraction/google-translate';
import type { Command } from '../../types';

const command: Command = {
    name: 'translate',
    description: 'Translate a text',
    category: 'Utility',
    emoji: '🌐',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    slash: true,
    prefix: false,
    options: [
        { type: ApplicationCommandOptionType.String, name: 'text', description: 'Text to translate', required: true },
        {
            type: ApplicationCommandOptionType.String,
            name: 'locale',
            description: 'Target language code, e.g. en or id',
            required: true,
        },
    ],
    async execute(ctx) {
        const text = String(ctx.options.get('text') ?? '');
        const locale = String(ctx.options.get('locale') ?? '');
        try {
            const translated = await translate(text, { to: locale });
            const embed = new EmbedBuilder()
                .setTitle('Translation result')
                .addFields(
                    { name: 'Query', value: text.slice(0, 1024), inline: true },
                    { name: 'Result', value: translated.text.slice(0, 1024), inline: true },
                    { name: 'Translated to', value: locale, inline: true },
                )
                .setColor(Colors.Blue)
                .setFooter({ text: ctx.user.tag })
                .setTimestamp();
            return ctx.send({ embeds: [embed] });
        } catch {
            return ctx.reply('Uh oh! Something unexpected happened. Check the usage and try again.');
        }
    },
};
export default command;
