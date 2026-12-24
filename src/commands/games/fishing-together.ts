import { EmbedBuilder, InviteTargetType, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';

const FISHING_TOGETHER_APP = '814288819477020702';

const command: Command = {
    name: 'fishing-together',
    description: 'Play Fishing Together in a voice channel',
    category: 'Games',
    emoji: '🎣',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.Connect,
        PermissionFlagsBits.CreateInstantInvite,
    ],
    slash: false,
    async execute(ctx) {
        const voice = ctx.member.voice.channel;
        if (!voice) {
            const embed = new EmbedBuilder()
                .setDescription(':x: | You need to be in a voice channel to run this command!')
                .setColor('Red');
            return ctx.send({ embeds: [embed] });
        }
        const invite = await voice.createInvite({
            targetType: InviteTargetType.EmbeddedApplication,
            targetApplication: FISHING_TOGETHER_APP,
            maxAge: 0,
        });
        return ctx.reply(`Hey, here is your link! Click it to start the activity: ${invite.url}`);
    },
};

export default command;
