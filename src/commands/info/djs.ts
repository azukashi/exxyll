import { ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import { textOption } from '../../libs/context';

interface DocsMember {
    name: string;
    description?: string;
}

interface DocsEntry {
    name: string;
    description?: string;
    methods?: DocsMember[];
    props?: DocsMember[];
    events?: DocsMember[];
}

interface Docs {
    classes?: DocsEntry[];
    interfaces?: DocsEntry[];
    typedefs?: DocsEntry[];
}

const DOCS_URL = 'https://raw.githubusercontent.com/discordjs/docs/main/discord.js/main.json';
let cache: Promise<Docs> | undefined;

function loadDocs(): Promise<Docs> {
    cache ??= fetch(DOCS_URL, { signal: AbortSignal.timeout(15000) })
        .then(async res => {
            if (!res.ok) throw new Error(`Docs request failed with status ${res.status}`);
            return (await res.json()) as Docs;
        })
        .catch(err => {
            cache = undefined;
            throw err;
        });
    return cache;
}

const command: Command = {
    name: 'djs',
    description: 'Search for a class or property in the discord.js docs',
    category: 'Info',
    emoji: '<:djs:849590909943414806>',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    options: [
        { type: ApplicationCommandOptionType.String, name: 'query', description: 'Text to search', required: true },
    ],
    async execute(ctx) {
        const query = textOption(ctx, 'query').trim();
        if (!query) return ctx.reply('Please specify a query to search!');
        let docs: Docs;
        try {
            docs = await loadDocs();
        } catch (err) {
            console.log(err);
            return ctx.reply('The docs request failed. Try again later.');
        }
        const entries = [...(docs.classes ?? []), ...(docs.interfaces ?? []), ...(docs.typedefs ?? [])];
        const [head, memberName] = query.split(/[#.\s]+/).filter(Boolean);
        const wanted = (memberName ?? head ?? '').toLowerCase();
        const parent = memberName ? entries.find(entry => entry.name.toLowerCase() === head?.toLowerCase()) : undefined;
        const member = parent
            ? [...(parent.methods ?? []), ...(parent.props ?? []), ...(parent.events ?? [])].find(
                  item => item.name.toLowerCase() === wanted,
              )
            : undefined;
        const entry =
            parent && member
                ? parent
                : (entries.find(item => item.name.toLowerCase() === wanted) ??
                  entries.find(item => item.name.toLowerCase().includes(wanted)));
        if (!entry) return ctx.reply('No results found.');
        const title = member ? `${entry.name}#${member.name}` : entry.name;
        const description = (member?.description || entry.description || 'No description available.').slice(0, 4000);
        const embed = new EmbedBuilder()
            .setTitle(title)
            .setURL(`https://discord.js.org/docs/packages/discord.js/main/${entry.name}:Class`)
            .setDescription(description)
            .setColor('#5865F2');
        if (!member) {
            const methods = (entry.methods ?? []).filter(item => !item.name.startsWith('_')).slice(0, 10);
            const props = (entry.props ?? []).filter(item => !item.name.startsWith('_')).slice(0, 10);
            if (methods.length)
                embed.addFields({ name: 'Methods', value: methods.map(item => `\`${item.name}\``).join(', ') });
            if (props.length)
                embed.addFields({ name: 'Properties', value: props.map(item => `\`${item.name}\``).join(', ') });
        }
        return ctx.send({ embeds: [embed] });
    },
};
export default command;
