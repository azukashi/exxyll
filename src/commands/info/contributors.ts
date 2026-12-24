import { PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';

interface Contributor {
    login: string;
    contributions: number;
    type: string;
}

const command: Command = {
    name: 'contributors',
    description: 'List contributors of the exxyll repository',
    category: 'info',
    emoji: '<:members:863214932883800138>',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    async execute(ctx) {
        const res = await fetch('https://api.github.com/repos/azukashi/exxyll/contributors', {
            headers: { 'User-Agent': 'exxyll', Accept: 'application/vnd.github+json' },
            signal: AbortSignal.timeout(8000),
        });
        if (!res.ok) return ctx.reply('Could not fetch contributors right now.');
        const contributors = (await res.json()) as Contributor[];
        const lines = contributors
            .filter(c => c.type === 'User' && !c.login.includes('[bot]'))
            .map(c => `**${c.login}** with \`${c.contributions}\` contributions.`);
        return ctx.send({
            content: `**Contributors on __exxyll__ repository**\n\n${lines.join('\n')}`,
            allowedMentions: { parse: [] },
        });
    },
};
export default command;
