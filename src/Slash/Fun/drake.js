const { CommandInteraction, Client, MessageAttachment } = require('discord.js');
const fetch = require('node-fetch');

module.exports = {
    name: 'drake',
    description: 'Generates a Drake Memes',
    options: [
        {
            type: 3,
            name: 'text_1',
            description: 'First Argument',
            required: true,
        },
        {
            type: 3,
            name: 'text_2',
            description: 'Second Argument',
            required: true,
        },
    ],
    userperm: 'SEND_MESSAGES',
    botperm: 'SEND_MESSAGES',
    /**
     * @param {Client} client
     * @param {CommandInteraction} interaction
     * @param {String[]} args
     */
    run: async (client, interaction, args) => {
        const [text_1] = args;
        const [text_2] = args;
        const res = await fetch(
            `https://api.popcat.xyz/drake?text1=${encodeURIComponent(text_1)}&text2=${encodeURIComponent(text_2)}`,
            { timeout: 8000 },
        );
        let buffer = await res.buffer();
        const drakememe = new MessageAttachment(buffer);
        interaction.followUp({ files: [buffer] });
    },
};
