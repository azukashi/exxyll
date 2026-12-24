const { Client, CommandInteraction, MessageEmbed } = require('discord.js');

module.exports = {
    name: 'emojify',
    description: 'Emojify a text',
    options: [
        {
            type: 3,
            name: 'text',
            description: 'Text to convert to emojis',
            required: true,
        },
    ],
    userperm: ['SEND_MESSAGES'],
    botperm: ['SEND_MESSAGES'],
    /**
     * @param {Client} client
     * @param {CommandInteraction} interaction
     * @param {String[]} args
     */
    run: async (client, interaction, args) => {
        const [text] = args;
        interaction.followUp({ content: emojify(text), allowedMentions: { parse: [] } });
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
