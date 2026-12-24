import { EmbedBuilder, InviteTargetType, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';

const YOUTUBE_TOGETHER_APP = '755600276941176913';

const command: Command = {
    name: 'youtube-together',
    description: 'Start a YouTube Together activity in your voice channel',
    category: 'utility',
    aliases: ['ytt'],
    emoji: '👥',
    userPermissions: [PermissionFlagsBits.SendMessages, PermissionFlagsBits.Connect],
    botPermissions: [
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.Connect,
        PermissionFlagsBits.CreateInstantInvite,
    ],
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
            targetApplication: YOUTUBE_TOGETHER_APP,
            maxAge: 0,
        });
        return ctx.reply(`Hey, here is your link! Click it to start the activity: ${invite.url}`);
    },
};
export default command;
