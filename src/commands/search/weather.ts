import { ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits, type ColorResolvable } from 'discord.js';
import type { Command } from '../../types';
import { textOption } from '../../libs/context';

interface WeatherResult {
    current: {
        observationpoint: string;
        skytext: string;
        imageUrl: string;
        temperature: string;
        winddisplay: string;
        feelslike: string;
        humidity: string;
    };
    location: { timezone: string };
}

const weather = require('weather-js') as {
    find(
        options: { search: string; degreeType: string },
        callback: (error: unknown, result: WeatherResult[] | undefined) => void,
    ): void;
};

const command: Command = {
    name: 'weather',
    aliases: ['wthr'],
    description: 'Search information about current weather in specific country',
    category: 'Search',
    emoji: '⛅',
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
        if (!location) {
            const embed = new EmbedBuilder().setTitle('Error usage').setDescription('Usage: weather <place>');
            return ctx.send({ embeds: [embed] });
        }
        const result = await new Promise<WeatherResult[] | undefined>(resolve => {
            weather.find({ search: location, degreeType: 'C' }, (_error, found) => resolve(found));
        });
        if (!result?.length) {
            const embed = new EmbedBuilder().setTitle('404').setDescription('Could not find this country');
            return ctx.send({ embeds: [embed] });
        }
        const { current, location: place } = result[0];
        const roleColor = ctx.guild.members.me?.displayHexColor;
        const embed = new EmbedBuilder()
            .setTitle(`Weather information for ${current.observationpoint}`)
            .setDescription(`**${current.skytext}**`)
            .setThumbnail(current.imageUrl)
            .setColor((!roleColor || roleColor === '#000000' ? '#ffffff' : roleColor) as ColorResolvable)
            .addFields(
                { name: 'Timezone', value: `UTC${place.timezone}`, inline: true },
                { name: 'Degree Type', value: 'Celsius', inline: true },
                { name: 'Temperature', value: `${current.temperature}°`, inline: true },
                { name: 'Wind', value: current.winddisplay, inline: true },
                { name: 'Feels like', value: `${current.feelslike}°`, inline: true },
                { name: 'Humidity', value: `${current.humidity}%`, inline: true },
            )
            .setFooter({ text: ctx.user.tag, iconURL: ctx.user.displayAvatarURL() });
        return ctx.send({ embeds: [embed] });
    },
};

export default command;
