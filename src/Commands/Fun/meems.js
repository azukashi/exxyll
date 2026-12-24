const { Client, Message, MessageEmbed } = require('discord.js');
const { fetchJson } = require('../../Utility/fetchJson');

module.exports = {
    name: 'memes',
    aliases: ['meme'],
    description: 'Generate Random Memes',
    emoji: '🤣',
    userperm: ['SEND_MESSAGES'],
    botperm: ['SEND_MESSAGES'],
    /**
     * @param {Client} client
     * @param {Message} message
     * @param {String[]} args
     */
    run: async (client, message, args) => {
        const meme = await fetchJson('https://api.popcat.xyz/meme');
        const embed = new MessageEmbed()
            .setTitle(meme.title)
            .setURL(meme.link)
            .setColor('#5865F2')
            .setImage(meme.content.image)
            .setFooter({ text: `r/${meme.subreddit}` });

        message.channel.send({ embeds: [embed] });
    },
};
