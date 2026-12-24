import { PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import Prefix from '../../models/Prefix';
import { config } from '../../libs/config';

const command: Command = {
    name: 'reset-prefix',
    description: 'Reset the prefix to the default',
    category: 'Config',
    emoji: '🗑️',
    userPermissions: [PermissionFlagsBits.ManageGuild],
    botPermissions: [PermissionFlagsBits.ManageGuild],
    async execute(ctx) {
        try {
            await Prefix.findOneAndDelete({ Guild: ctx.guild.id });
            ctx.client.prefixCache.delete(ctx.guild.id);
        } catch (err) {
            console.log(err);
            return ctx.reply('I could not reset the prefix. Try again later.');
        }
        return ctx.send(`The prefix has been reset to **${config.prefix}**`);
    },
};

export default command;
