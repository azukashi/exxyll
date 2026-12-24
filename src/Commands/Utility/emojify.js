const { Client, Message, MessageEmbed } = require('discord.js');

module.exports = {
    name: 'emojify',
    description: 'Emojify a text',
    aliases: [],
    emoji: '🇦',
    userperm: ['SEND_MESSAGES'],
    botperm: ['SEND_MESSAGES'],
    /**
     * @param {Client} client
     * @param {Message} message
     * @param {String[]} args
     */
    run: async (client, message, args) => {
        const text = args.join(' ');
        if (!text) return message.reply({ content: 'Please specify a text!' });
        message.channel.send({ content: emojify(text), allowedMentions: { parse: [] } });
    },
};

const emojify = text =>
    [...text.toLowerCase()]
        .map(char => {
            if (/[a-z]/.test(char)) return String.fromCodePoint(0x1f1e6 + char.charCodeAt(0) - 97);
            if (/[0-9]/.test(char)) return `${char}\uFE0F\u20E3`;
            return char === ' ' ? '   ' : char;
        })
        .join(' ');
