import { Client, Collection, GatewayIntentBits, Partials } from 'discord.js';
import mongoose from 'mongoose';
import chalk from 'chalk';
import type { Command, ExxyllClient } from './types';
import Prefix from './models/Prefix';
import { loadCommands, registerCommandHandlers, registerSlashCommands } from './handler';
import { restoreReminders } from './libs/reminders';
import { logError } from './libs/log';
import { config, validateConfig } from './libs/config';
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
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.DirectMessages,
    ],
    partials: [Partials.Channel],
}) as ExxyllClient;

client.commands = new Collection<string, Command>();
client.aliases = new Collection<string, string>();
client.prefixCache = new Map();

setInterval(() => {
    const now = Date.now();
    for (const [guildId, cached] of client.prefixCache) if (cached.expiresAt <= now) client.prefixCache.delete(guildId);
}, 300000).unref();
client.prefix = async message => {
    if (!message.guild) return config.prefix;
    const cached = client.prefixCache.get(message.guild.id);
    if (cached && cached.expiresAt > Date.now()) return cached.prefix;
    try {
        const data = await Prefix.findOne({ Guild: message.guild.id }).select('Prefix').lean();
        const prefix = data?.Prefix || config.prefix;
        client.prefixCache.set(message.guild.id, { prefix, expiresAt: Date.now() + 60000 });
        return prefix;
    } catch (err) {
        logError('prefix', err, { guild: message.guild.id });
        const fallback = config.prefix;
        client.prefixCache.set(message.guild.id, { prefix: fallback, expiresAt: Date.now() + 60000 });
        return fallback;
    }
};

async function main(): Promise<void> {
    validateConfig();

    mongoose.set('strictQuery', true);
    await mongoose.connect(config.mongo, { serverSelectionTimeoutMS: 5000 });
    console.log(`${chalk.grey.bold('[INFO]  ')}${chalk.green.bold('Connected to the database!')}`);

    await loadCommands(client);
    registerCommandHandlers(client);
    registerWelcomer(client);
    registerReady(client);
    registerReactions(client);
    registerQotd(client);
    registerOnKick(client);

    client.once('ready', async () => {
        if ((client.shard?.ids[0] ?? 0) !== 0) return;
        try {
            await registerSlashCommands(client);
            await restoreReminders(client);
        } catch (err) {
            logError('startup', err);
            process.exit(1);
        }
    });

    await client.login(config.token);
}

client.on('error', err => logError('discord', err));
client.on('shardError', err => logError('discord-shard', err));
mongoose.connection.on('error', err => logError('mongoose', err));
mongoose.connection.on('disconnected', () => console.error(`[${new Date().toISOString()}] [mongoose] disconnected`));
mongoose.connection.on('reconnected', () => console.log(`[${new Date().toISOString()}] [mongoose] reconnected`));

process.on('unhandledRejection', err => {
    logError('unhandledRejection', err);
    process.exit(1);
});
process.on('uncaughtException', err => {
    logError('uncaughtException', err);
    process.exit(1);
});

let shuttingDown = false;
const shutdown = async (): Promise<void> => {
    if (shuttingDown) return;
    shuttingDown = true;
    client.destroy();
    await mongoose.disconnect().catch(err => logError('shutdown', err));
    process.exit(0);
};
process.on('SIGTERM', () => void shutdown());
process.on('SIGINT', () => void shutdown());

main().catch(err => {
    logError('startup', err);
    process.exit(1);
});
