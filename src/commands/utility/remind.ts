import { ApplicationCommandOptionType, Colors, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import { scheduleReminder } from '../../libs/reminders';
import { textOption } from '../../libs/context';

export function parseDuration(input: string): number | null {
    const match = /^(\d+)\s*(s|m|h|d)$/i.exec(input.trim());
    if (!match) return null;
    const unit = { s: 1000, m: 60000, h: 3600000, d: 86400000 }[match[2]!.toLowerCase() as 's' | 'm' | 'h' | 'd'];
    return Number(match[1]) * unit;
}

const command: Command = {
    name: 'remind',
    description: 'Reminds you about something after a set time',
    category: 'utility',
    aliases: ['remindme'],
    emoji: '⌛',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    options: [
        {
            type: ApplicationCommandOptionType.String,
            name: 'time',
            description: 'Duration, e.g. 10m, 2h, 1d',
            required: true,
        },
        {
            type: ApplicationCommandOptionType.String,
            name: 'todo',
            description: 'What to remind you about',
            required: true,
        },
    ],
    async execute(ctx) {
        const time = String(ctx.options.get('time') ?? ctx.args[0] ?? '');
        const text = textOption(ctx, 'todo', 1).trim();
        if (!time) return ctx.reply('Please set a time for the reminder!');
        if (!text) return ctx.reply('Please state a reminder!');
        if (text.length > 500) return ctx.reply('Maximum reminder length is 500 characters.');
        const duration = parseDuration(time);
        if (!duration || duration < 1000 || duration > 7 * 24 * 60 * 60 * 1000) {
            return ctx.reply('Please set a duration between 1 second and 7 days, for example `10m`.');
        }
        await scheduleReminder(ctx.client, {
            userId: ctx.user.id,
            guildId: ctx.guild.id,
            channelId: ctx.channel.id,
            text,
            remindAt: new Date(Date.now() + duration),
        });
        const embed = new EmbedBuilder()
            .setColor(Colors.Blue)
            .setTitle('Reminder set!')
            .setThumbnail(ctx.user.displayAvatarURL())
            .setDescription(`Successfully set <@${ctx.user.id}> a reminder!`)
            .addFields({ name: '⌛ Reminded in', value: `\`${time}\`` }, { name: '👥 Reminder', value: text })
            .setTimestamp();
        return ctx.send({ embeds: [embed] });
    },
};
export default command;
