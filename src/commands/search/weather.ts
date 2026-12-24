import { ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits, type ColorResolvable } from 'discord.js';
import type { Command } from '../../types';
import { textOption } from '../../libs/context';
import { fetchJson } from '../../libs/http';

interface WttrResponse {
    current_condition?: {
        FeelsLikeC: string;
        humidity: string;
        observation_time: string;
        temp_C: string;
        weatherDesc: { value: string }[];
        weatherIconUrl: { value: string }[];
        winddir16Point: string;
        windspeedKmph: string;
    }[];
    nearest_area?: {
        areaName: { value: string }[];
        country: { value: string }[];
        region: { value: string }[];
    }[];
}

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
        const result = await fetchJson<WttrResponse>(`https://wttr.in/${encodeURIComponent(location)}`, {
            format: 'j1',
        }).catch(() => undefined);
        const current = result?.current_condition?.[0];
        const area = result?.nearest_area?.[0];
        if (!current || !area) {
            const embed = new EmbedBuilder().setTitle('404').setDescription('Could not find this country');
            return ctx.send({ embeds: [embed] });
        }
        const place = [area.areaName[0]?.value, area.region[0]?.value, area.country[0]?.value]
            .filter(Boolean)
            .join(', ');
        const roleColor = ctx.guild.members.me?.displayHexColor;
        const embed = new EmbedBuilder()
            .setTitle(`Weather information for ${place}`)
            .setDescription(`**${current.weatherDesc[0]?.value ?? 'Unknown'}**`)
            .setColor((!roleColor || roleColor === '#000000' ? '#ffffff' : roleColor) as ColorResolvable)
            .addFields(
                { name: 'Observed', value: `${current.observation_time} UTC`, inline: true },
                { name: 'Degree Type', value: 'Celsius', inline: true },
                { name: 'Temperature', value: `${current.temp_C}°`, inline: true },
                { name: 'Wind', value: `${current.windspeedKmph} km/h ${current.winddir16Point}`, inline: true },
                { name: 'Feels like', value: `${current.FeelsLikeC}°`, inline: true },
                { name: 'Humidity', value: `${current.humidity}%`, inline: true },
            )
            .setFooter({ text: ctx.user.tag, iconURL: ctx.user.displayAvatarURL() });
        const icon = current.weatherIconUrl[0]?.value;
        if (icon) embed.setThumbnail(icon);
        return ctx.send({ embeds: [embed] });
    },
};

export default command;
