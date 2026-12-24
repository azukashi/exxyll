const { Client, Message, MessageEmbed } = require('discord.js');
const prefixSchema = require('../../Models/Prefix');

module.exports = {
    name: 'set-prefix',
    description: 'Set Custom Prefixes',
    emoji: '➕',
    userperm: ['MANAGE_GUILD'],
    botperm: ['MANAGE_GUILD'],
    /**
     * @param {Client} client
     * @param {Message} message
     * @param {String[]} args
     */
    run: async (client, message, args) => {
        const prefix = args.join(' ').trim();
        if (!prefix || prefix.length > 5 || /\s/.test(prefix)) {
            return message.reply('Please specify a prefix of at most 5 characters, without spaces.');
        }
        try {
            await prefixSchema.findOneAndUpdate(
                { Guild: message.guild.id },
                { Prefix: prefix },
                { upsert: true, new: true },
            );
            client.prefixCache?.delete(message.guild.id);
        } catch (err) {
            console.log(err);
            return message.reply('I could not save that prefix. Try again later.');
        }
        message.channel.send({ content: `Prefix has been updated to **${prefix}**` });
    },
};
