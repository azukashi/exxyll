const { Client, Collection } = require('discord.js');
const { DiscordTogether } = require('discord-together');
const prefixSchema = require('./src/Models/Prefix');
require('dotenv').config();

const client = new Client({
    intents: [
        'GUILDS',
        'GUILD_MEMBERS',
        'GUILD_MESSAGES',
        'GUILD_MESSAGE_REACTIONS',
        'GUILD_VOICE_STATES',
        'GUILD_PRESENCES',
        'DIRECT_MESSAGES',
    ],
});
module.exports = client;

client.commands = new Collection();
client.slashCommands = new Collection();
client.aliases = new Collection();
client.discordTogether = new DiscordTogether(client);
client.config = process.env;
client.prefixCache = new Map();
client.prefix = async message => {
    if (!message.guild) return process.env.PREFIX;
    const cached = client.prefixCache.get(message.guild.id);
    if (cached && cached.expiresAt > Date.now()) return cached.prefix;
    try {
        const data = await prefixSchema.findOne({ Guild: message.guild.id });
        const prefix = data?.Prefix || process.env.PREFIX;
        client.prefixCache.set(message.guild.id, { prefix, expiresAt: Date.now() + 60000 });
        return prefix;
    } catch (err) {
        console.log(err);
        return process.env.PREFIX;
    }
};

const main = async () => {
    const missing = ['TOKEN', 'MONGO', 'OWNERID', 'PREFIX'].filter(name => !process.env[name]);
    if (missing.length) throw new Error(`Missing required environment variables: ${missing.join(', ')}`);

    await require('./src/Handler/Mongoose')();
    require('./src/Utility/Levelling');
    await require('./src/Handler')(client);
    await client.login(process.env.TOKEN);
};

main().catch(err => {
    console.error(err);
    process.exit(1);
});
