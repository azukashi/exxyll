const { Client, Collection } = require('discord.js');
const { DiscordTogether } = require('discord-together');
const fs = require('fs');
const prefixSchema = require('./src/Models/Prefix');
require('dotenv').config();

const client = new Client({
    intents: 32767,
});
module.exports = client;

client.commands = new Collection();
client.slashCommands = new Collection();
client.aliases = new Collection();
client.snipes = new Collection();
client.categories = fs.readdirSync('./src/Commands');
client.discordTogether = new DiscordTogether(client);
client.config = process.env;
client.prefix = async message => {
    if (!message.guild) return process.env.PREFIX;
    try {
        const data = await prefixSchema.findOne({ Guild: message.guild.id });
        return data?.Prefix || process.env.PREFIX;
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
