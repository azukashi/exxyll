import { EmbedBuilder, PermissionFlagsBits, type Message } from 'discord.js';
import type { Command, CommandContext } from '../../types';

interface NpmPackage {
    name: string;
    description?: string;
    license?: string;
    author?: { name: string };
    'dist-tags': { latest: string };
    time: { created: string; modified?: string };
    repository?: { url: string };
    maintainers: { name: string }[];
}

function formatDate(value: string): string {
    const date = new Date(value);
    const pad = (part: number) => `${part}`.padStart(2, '0');
    return `${date.getUTCFullYear()}/${pad(date.getUTCMonth() + 1)}/${pad(date.getUTCDate())} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}`;
}

async function promptForQuery(ctx: CommandContext): Promise<string | undefined> {
    const embed = new EmbedBuilder()
        .setTitle(':package: Search at npmjs')
        .setDescription(
            'What npm package are you looking for? Just type then i will search! You have **30s** ⌛ \nType `cancel` to cancel the command.',
        )
        .setThumbnail('https://static.npmjs.com/338e4905a2684ca96e08c7780fc68412.png')
        .setColor('Green');
    await ctx.send({ embeds: [embed] });
    if (!('awaitMessages' in ctx.channel)) return undefined;
    const collected = await ctx.channel
        .awaitMessages({
            filter: (message: Message) => message.author.id === ctx.user.id,
            max: 1,
            time: 30000,
            errors: ['time'],
        })
        .catch(() => undefined);
    const first = collected?.first();
    if (!first) {
        await ctx.send({ content: "You didn't respond. Command aborted." });
        return undefined;
    }
    if (first.content.toLowerCase() === 'cancel') {
        await first.react('👍').catch(() => undefined);
        return undefined;
    }
    return first.content;
}

const command: Command = {
    name: 'npm',
    aliases: ['npmjs'],
    description: 'Search and returns information about an npm package',
    category: 'Search',
    emoji: '📦',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    slash: false,
    async execute(ctx) {
        const query = ctx.args.join(' ') || (await promptForQuery(ctx));
        if (!query) return;
        const response = await fetch(`https://registry.npmjs.com/${encodeURIComponent(query)}`, {
            signal: AbortSignal.timeout(8000),
        }).catch(err => {
            console.log(err);
            return undefined;
        });
        if (!response) return ctx.send({ content: 'The npm request failed. Try again later.' });
        if (response.status === 404) {
            return ctx.send({
                content: 'No search results found, maybe try searching for something that exists.',
            });
        }
        if (!response.ok) return ctx.send({ content: 'The npm request failed. Try again later.' });
        const body = (await response.json()) as NpmPackage;
        const repository = body.repository?.url.split('+')[1];
        const embed = new EmbedBuilder()
            .setColor(0xde2c2c)
            .setTitle(body.name)
            .setURL(`https://www.npmjs.com/package/${body.name}`)
            .setDescription(body.description || 'No description.')
            .addFields(
                { name: '❯ Version', value: body['dist-tags'].latest, inline: true },
                { name: '❯ License', value: body.license || 'None', inline: true },
                { name: '❯ Author', value: body.author?.name || '???', inline: true },
                { name: '❯ Creation Date', value: formatDate(body.time.created), inline: true },
                {
                    name: '❯ Modification Date',
                    value: body.time.modified ? formatDate(body.time.modified) : 'None',
                    inline: true,
                },
                {
                    name: '❯ Repository',
                    value: repository ? `[View Here](${repository})` : 'None',
                    inline: true,
                },
                { name: '❯ Maintainers', value: body.maintainers.map(user => user.name).join(', ') || 'None' },
            );
        return ctx.send({ embeds: [embed] });
    },
};

export default command;
