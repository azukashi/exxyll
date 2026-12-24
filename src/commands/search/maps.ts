import { ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import { textOption } from '../../libs/context';

interface NominatimPlace {
    display_name: string;
    lat: string;
    lon: string;
    type?: string;
    class?: string;
}

const command: Command = {
    name: 'maps',
    aliases: ['gmaps'],
    description: 'Returns information about a location',
    category: 'Search',
    emoji: '🗺️',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    options: [
        {
            type: ApplicationCommandOptionType.String,
            name: 'location',
            description: 'Location to search',
            required: true,
        },
    ],
    async execute(ctx) {
        const location = textOption(ctx, 'location');
        if (!location) return ctx.reply('Provide a valid location');
        try {
            const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(location)}&format=json&limit=1`;
            const response = await fetch(url, {
                headers: { 'User-Agent': 'Exxyll Discord Bot (https://github.com/azukashi/exxyll)' },
                signal: AbortSignal.timeout(8000),
            });
            if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
            const places = (await response.json()) as NominatimPlace[];
            const place = places[0];
            if (!place) return ctx.reply(`No results found for \`${location}\`.`);
            const osmUrl = `https://www.openstreetmap.org/?mlat=${place.lat}&mlon=${place.lon}#map=13/${place.lat}/${place.lon}`;
            const embed = new EmbedBuilder()
                .setTitle(place.display_name)
                .setURL(osmUrl)
                .addFields(
                    { name: 'Latitude', value: place.lat, inline: true },
                    { name: 'Longitude', value: place.lon, inline: true },
                    { name: 'Type', value: place.type || place.class || 'Unknown', inline: true },
                )
                .setColor('#5865F2')
                .setFooter({ text: 'Data © OpenStreetMap contributors' });
            return ctx.send({ embeds: [embed] });
        } catch (err) {
            return ctx.reply(`An error occurred: \`${err instanceof Error ? err.message : err}\`. Try again later!`);
        }
    },
};
export default command;
