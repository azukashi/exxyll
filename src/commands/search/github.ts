import { ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';

interface GitHubUser {
    login: string;
    name: string | null;
    html_url: string;
    avatar_url: string;
    bio: string | null;
    location: string | null;
    email: string | null;
    blog: string | null;
    created_at: string;
    followers: number;
    following: number;
}

const command: Command = {
    name: 'github',
    aliases: ['gh'],
    description: 'Returns GitHub User Information',
    category: 'Search',
    emoji: '🐈',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    options: [
        {
            type: ApplicationCommandOptionType.String,
            name: 'username',
            description: 'GitHub Username',
            required: true,
        },
    ],
    async execute(ctx) {
        const user = (ctx.options.get('username') as string | undefined) ?? ctx.args.join(' ');
        if (!user) return ctx.reply('Please specify a GitHub username to search!');
        try {
            const response = await fetch(`https://api.github.com/users/${encodeURIComponent(user)}`, {
                signal: AbortSignal.timeout(8000),
            });
            if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
            const body = (await response.json()) as GitHubUser;
            const creationDate = new Intl.DateTimeFormat('en-US', {
                dateStyle: 'full',
                timeStyle: 'short',
            }).format(new Date(body.created_at));
            const embed = new EmbedBuilder()
                .setTitle(body.name || body.login)
                .setURL(body.html_url)
                .setThumbnail(body.avatar_url)
                .addFields(
                    { name: 'Bio', value: body.bio || 'None' },
                    { name: 'Location', value: body.location || 'None' },
                    { name: 'Email', value: body.email || 'None' },
                    { name: 'Website', value: body.blog || 'None' },
                    { name: 'Creation date', value: creationDate },
                    { name: 'Followers', value: `${body.followers}` },
                    { name: 'Following', value: `${body.following}` },
                )
                .setColor('Blue')
                .setTimestamp();
            return ctx.send({ embeds: [embed] });
        } catch (err) {
            console.log(err);
            return ctx.reply('GitHub user not found or the request failed.');
        }
    },
};

export default command;
