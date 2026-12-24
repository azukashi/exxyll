import { ApplicationCommandOptionType, Colors, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import { buildUrl } from '../../libs/http';

type TranslateResponse = [Array<[string, string]>, unknown, string];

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
        if (!/^[a-z]{2,3}(-[A-Za-z]{2,4})?$/.test(locale)) {
            return ctx.reply('Use a language code like `en` or `id`.');
        }
        try {
            const url = buildUrl('https://translate.googleapis.com/translate_a/single', {
                client: 'gtx',
                sl: 'auto',
                tl: locale,
                dt: 't',
                q: text,
            });
            const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
            if (!response.ok) throw new Error(`Translate request failed with ${response.status}`);
            const body = (await response.json()) as TranslateResponse;
            const translated = body[0].map(segment => segment[0]).join('');
            if (!translated) throw new Error('Translate response was empty');
            const embed = new EmbedBuilder()
                .setTitle('Translation result')
                .addFields(
                    { name: 'Query', value: text.slice(0, 1024), inline: true },
                    { name: 'Result', value: translated.slice(0, 1024), inline: true },
                    { name: 'Translated to', value: locale, inline: true },
                )
                .setColor(Colors.Blue)
                .setFooter({ text: ctx.user.tag })
                .setTimestamp();
            return ctx.send({ embeds: [embed] });
        } catch {
            return ctx.reply('Translation failed right now. Check the language code and try again.');
        }
    },
};
export default command;
