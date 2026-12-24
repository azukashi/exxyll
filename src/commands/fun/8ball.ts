import { ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import { textOption } from '../../libs/context';

const responses = [
    'It is certain',
    'It is decidedly so',
    'Without a doubt',
    'Yes definitely',
    'You may rely on it',
    'As I see it, yes',
    'Most likely',
    'For sure',
    'Outlook good',
    'Yes',
    'Signs point to yes',
    'Reply hazy try again',
    'Ask again later',
    'Better not tell you now',
    'Cannot predict now',
    'Concentrate and ask again',
    "Don't count on it",
    'My reply is no',
    'My sources say no',
    'Outlook not so good',
    'Very doubtful',
];

const command: Command = {
    name: '8ball',
    description: 'Ask a question and let 8ball decide the answer',
    category: 'Fun',
    emoji: '🎱',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    options: [
        {
            type: ApplicationCommandOptionType.String,
            name: 'question',
            description: 'Your question',
            required: true,
        },
    ],
    async execute(ctx) {
        const question = textOption(ctx, 'question');
        if (!question) return ctx.reply('Please specify a question!');
        const embed = new EmbedBuilder()
            .setColor('Blue')
            .setThumbnail(ctx.user.displayAvatarURL())
            .setTitle('🎱 8ball')
            .addFields(
                { name: `${ctx.user.username}'s question`, value: question },
                {
                    name: '8ball says',
                    value: responses[Math.floor(Math.random() * responses.length)] ?? 'Ask again later.',
                },
            )
            .setTimestamp();
        return ctx.send({ embeds: [embed] });
    },
};

export default command;
