import { Client, Collection, GatewayIntentBits, Partials } from 'discord.js';
import mongoose from 'mongoose';
import chalk from 'chalk';
import 'dotenv/config';
import type { Command, ExxyllClient } from './types';
import Prefix from './models/Prefix';
import { loadCommands, registerCommandHandlers, registerSlashCommands } from './handler';
import { restoreReminders } from './utils/reminders';
import { register as registerWelcomer } from './events/welcomer';
import { register as registerReady } from './events/ready';
import { register as registerReactions } from './events/reactions';
import { register as registerQotd } from './events/qotd';
import { register as registerOnKick } from './events/onKick';

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMessageReactions,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.GuildPresences,
        GatewayIntentBits.DirectMessages,
    ],
    partials: [Partials.Channel],
}) as ExxyllClient;

client.commands = new Collection<string, Command>();
client.aliases = new Collection<string, string>();
client.prefixCache = new Map();
client.prefix = async message => {
    if (!message.guild) return process.env.PREFIX ?? '!';
    const cached = client.prefixCache.get(message.guild.id);
    if (cached && cached.expiresAt > Date.now()) return cached.prefix;
    try {
        const data = await Prefix.findOne({ Guild: message.guild.id });
        const prefix = data?.Prefix || process.env.PREFIX || '!';
        client.prefixCache.set(message.guild.id, { prefix, expiresAt: Date.now() + 60000 });
        return prefix;
    } catch (err) {
        console.log(err);
        return process.env.PREFIX ?? '!';
    }
};

async function main(): Promise<void> {
    const missing = ['TOKEN', 'MONGO', 'OWNERID', 'PREFIX'].filter(name => !process.env[name]);
    if (missing.length) throw new Error(`Missing required environment variables: ${missing.join(', ')}`);

    mongoose.set('strictQuery', true);
    await mongoose.connect(process.env.MONGO!);
    console.log(`${chalk.grey.bold('[INFO]  ')}${chalk.green.bold('Connected to the database!')}`);

    loadCommands(client);
    registerCommandHandlers(client);
    registerWelcomer(client);
    registerReady(client);
    registerReactions(client);
    registerQotd(client);
    registerOnKick(client);

    client.once('ready', async () => {
        await registerSlashCommands(client).catch(console.log);
        await restoreReminders(client).catch(console.log);
    });

    await client.login(process.env.TOKEN);
}

main().catch(err => {
    console.error(err);
    process.exit(1);
});
