import { ApplicationCommandOptionType, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import Prefix from '../../models/Prefix';
import { textOption } from '../../libs/context';

const command: Command = {
    name: 'set-prefix',
    description: 'Set a custom prefix for this server',
    category: 'Config',
    emoji: '➕',
    userPermissions: [PermissionFlagsBits.ManageGuild],
    botPermissions: [PermissionFlagsBits.ManageGuild],
    options: [
        {
            type: ApplicationCommandOptionType.String,
            name: 'new_prefix',
            description: 'The new prefix, at most 5 characters without spaces',
            required: true,
        },
    ],
    async execute(ctx) {
        const prefix = textOption(ctx, 'new_prefix').trim();
        if (!prefix || prefix.length > 5 || /\s/.test(prefix)) {
            return ctx.reply('Please specify a prefix of at most 5 characters, without spaces.');
        }
        try {
            await Prefix.findOneAndUpdate({ Guild: ctx.guild.id }, { Prefix: prefix }, { upsert: true, new: true });
            ctx.client.prefixCache.delete(ctx.guild.id);
        } catch (err) {
            console.log(err);
            return ctx.reply('I could not save that prefix. Try again later.');
        }
        return ctx.send(`Prefix has been updated to **${prefix}**`);
    },
};

export default command;
