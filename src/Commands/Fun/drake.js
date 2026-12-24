const { Client, Message, MessageAttachment } = require('discord.js');
const fetch = require('node-fetch');

module.exports = {
    name: 'drake',
    description: 'Generate Drake Memes',
    aliases: [],
    emoji: '<:drakeYea:880266535908819025>',
    userperm: ['SEND_MESSAGES'],
    botperm: ['SEND_MESSAGES', 'ATTACH_FILES'],
    /**
     * @param {Client} client
     * @param {Message} message
     * @param {String[]} args
     */
    run: async (client, message, args) => {
        const split = args.join(' ').split(',');
        const user = split[0];
        const user2 = split[1];
        if (!user || !user2) return message.reply(`You need to specify two sentences separated with comma \`,\``);
        const res = await fetch(
            `https://api.popcat.xyz/drake?text1=${encodeURIComponent(user)}&text2=${encodeURIComponent(user2)}`,
            { timeout: 8000 },
        );
        let image = await res.buffer();
        const drakememe = new MessageAttachment(image);
        message.channel.send({ files: [drakememe] });
    },
};
