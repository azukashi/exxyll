const { CommandInteraction, Client, MessageEmbed } = require('discord.js');
const { fetchJson } = require('../../Utility/fetchJson');

module.exports = {
    name: 'meme',
    description: 'Generates random memes from Reddit',
    userperm: 'SEND_MESSAGES',
    botperm: 'SEND_MESSAGES',
    /**
     * @param {Client} client
     * @param {CommandInteraction} interaction
     * @param {String[]} args
     */
    run: async (client, interaction, args) => {
        const meme = await fetchJson('https://api.popcat.xyz/meme');
        const embed = new MessageEmbed()
            .setTitle(meme.title)
            .setURL(meme.link)
            .setColor('#5865F2')
            .setImage(meme.content.image)
            .setFooter({ text: `r/${meme.subreddit}` });

        interaction.followUp({ embeds: [embed] });
    },
};
