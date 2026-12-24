import { PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import WelcomeChannel from '../../models/WelcomeChannel';

const command: Command = {
    name: 'remove-welcome',
    description: 'Remove and disable the welcome feature',
    category: 'Welcoming',
    aliases: ['remove-welcoming', 'disable-welcome'],
    emoji: '🗑️',
    userPermissions: [PermissionFlagsBits.ManageGuild],
    botPermissions: [PermissionFlagsBits.ManageGuild],
    async execute(ctx) {
        try {
            await WelcomeChannel.findOneAndDelete({ Guild: ctx.guild.id });
        } catch (err) {
            console.log(err);
            return ctx.reply('I could not remove the welcome channel. Try again later.');
        }
        return ctx.reply('Successfully removed and disabled the welcome feature.');
    },
};

export default command;
