import { Events } from 'discord.js';
import type { ExxyllClient } from '../types';

const channel = (env: string, fallback: string): string => process.env[env] || fallback;

export const register = (client: ExxyllClient): void => {
    const flagChannels = new Set([
        channel('CONTENT_CHANNEL_ID', '1335336518981521459'),
        channel('LIVE_CHANNEL_ID', '1335336608592822302'),
    ]);
    const sparkleChannels = new Set([
        channel('INTRODUCTION_CHANNEL_ID', '1335474976391827460'),
        channel('JOIN_CHANNEL_ID', '1335332947514888299'),
    ]);
    const leaveChannel = channel('LEAVE_CHANNEL_ID', '1337408113359458405');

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
