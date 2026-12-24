import { Events } from 'discord.js';
import type { ExxyllClient } from '../types';
import { config } from '../libs/config';

export const register = (client: ExxyllClient): void => {
    const flagChannels = new Set([config.reactions.contentChannelId, config.reactions.liveChannelId]);
    const sparkleChannels = new Set([config.reactions.introductionChannelId, config.reactions.joinChannelId]);
    const leaveChannel = config.reactions.leaveChannelId;

    client.on(Events.MessageCreate, async message => {
        try {
            if (flagChannels.has(message.channel.id)) {
                for (const emoji of ['🇮', '🇰', '🇿', '❗']) await message.react(emoji);
            } else if (sparkleChannels.has(message.channel.id) && message.author.bot) {
                await message.react('✨');
            } else if (message.channel.id === leaveChannel && message.author.bot) {
                await message.react('🥺');
            }
        } catch (err) {
            console.error(err);
        }
    });
};

export default register;
