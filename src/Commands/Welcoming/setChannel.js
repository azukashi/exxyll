const { Client, Message, MessageEmbed } = require('discord.js');
const Schema = require('../../Models/WelcomeChannel');

module.exports = {
    name: 'set-welcome',
    description: 'Set welcoming system channel',
    aliases: ['set-welcoming'],
    emoji: '➕',
    userperm: ['MANAGE_GUILD'],
    botperm: ['SEND_MESSAGES'],
    /**
     * @param {Client} client
     * @param {Message} message
     * @param {String[]} args
     */
    run: async (client, message, args) => {
        const channel = message.mentions.channels.first();
        if (!channel) return message.reply({ content: 'Please mention a channel!' });
        try {
            await Schema.findOneAndUpdate(
                { Guild: message.guild.id },
                { Channel: channel.id },
                { upsert: true, new: true },
            );
        } catch (err) {
            console.log(err);
            return message.reply({ content: 'I could not save that welcome channel. Try again later.' });
        }
        message.reply({ content: `${channel} has been set as welcome channel!` });
    },
};
