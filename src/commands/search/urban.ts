import { ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import { embedColors } from '../../libs/embed';
import { textOption } from '../../libs/context';

interface UrbanEntry {
    word: string;
    permalink: string;
    definition: string;
    example: string;
    thumbs_up: number;
    thumbs_down: number;
}

function trim(input: string): string {
    return input.length > 1024 ? `${input.slice(0, 1020)} ...` : input;
}

const command: Command = {
    name: 'urban',
    aliases: ['urban-dictionary'],
    description: 'Search meaning of slang words, and phrases',
    category: 'Search',
    emoji: '📚',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    options: [
        {
            type: ApplicationCommandOptionType.String,
            name: 'query',
            description: 'Query to search',
            required: true,
        },
    ],
    async execute(ctx) {
        const query = textOption(ctx, 'query');
        if (!query) return ctx.reply('Please specify a word to search for!');
        const url = new URL('https://api.urbandictionary.com/v0/define');
        url.searchParams.set('term', query);
        const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
        if (!response.ok) return ctx.reply('The search request failed. Try again later.');
        const body = (await response.json()) as { list: UrbanEntry[] };
        const answer = body.list[0];
        if (!answer) return ctx.reply('No definition found.');
        const embed = new EmbedBuilder()
            .setTitle(answer.word)
            .setURL(answer.permalink)
            .setColor(embedColors.accent)
            .addFields(
                { name: 'DEFINITION', value: trim(answer.definition) || 'None' },
                { name: 'EXAMPLE', value: trim(answer.example) || 'None' },
                { name: 'RATINGS', value: `${answer.thumbs_up} 👍 || ${answer.thumbs_down} 👎` },
            );
        return ctx.send({ embeds: [embed] });
    },
};

export default command;
