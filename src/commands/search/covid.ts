import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';

interface CovidStats {
    cases: number;
    recovered: number;
    deaths: number;
}

const thumbnail =
    'https://upload.wikimedia.org/wikipedia/commons/thumb/8/82/SARS-CoV-2_without_background.png/478px-SARS-CoV-2_without_background.png';

const command: Command = {
    name: 'covid',
    aliases: ['corona', 'covid19'],
    description: 'Returns covid statistics at specified country',
    category: 'Search',
    emoji: '😷',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    slash: false,
    async execute(ctx) {
        const country = ctx.args.join(' ');
        if (!country) {
            const embed = new EmbedBuilder()
                .setTitle('Missing arguments')
                .setColor(0xff0000)
                .setDescription('You are missing some arguments! (ex: covid all || covid Canada)')
                .setTimestamp();
            return ctx.send({ embeds: [embed] });
        }
        const worldwide = country.toLowerCase() === 'all';
        const url = worldwide
            ? 'https://disease.sh/v3/covid-19/all'
            : `https://disease.sh/v3/covid-19/countries/${encodeURIComponent(country)}`;
        try {
            const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
            if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
            const data = (await response.json()) as CovidStats;
            const embed = new EmbedBuilder()
                .setTitle(worldwide ? 'Worldwide COVID-19 Stats 🌎' : `COVID-19 Stats for **${country}**`)
                .setThumbnail(thumbnail)
                .setColor('Red')
                .addFields(
                    { name: 'Confirmed cases', value: data.cases.toLocaleString() },
                    { name: 'Recovered', value: data.recovered.toLocaleString() },
                    { name: 'Deaths', value: data.deaths.toLocaleString() },
                );
            return ctx.send({ embeds: [embed] });
        } catch {
            return ctx.send({
                content: worldwide ? 'COVID-19 statistics are unavailable right now.' : 'Invalid country provided',
            });
        }
    },
};

export default command;
