const { Client, CommandInteraction, MessageEmbed } = require('discord.js');
const { fetchJson } = require('../../Utility/fetchJson');
const moment = require('moment');

module.exports = {
    name: 'github',
    description: 'Returns GitHub User Information',
    options: [
        {
            type: 3,
            name: 'username',
            description: 'GitHub Username',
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
        const [username] = args;
        fetchJson(`https://api.github.com/users/${encodeURIComponent(username)}`)
            .then(body => {
                const embed = new MessageEmbed()
                    .setTitle(`${body.name || body.login}`)
                    .setURL(body.html_url)
                    .setThumbnail(body.avatar_url)
                    .addFields(
                        { name: `Bio`, value: `${body.bio || 'None'}` },
                        { name: `Location`, value: `${body.location || 'None'}` },
                        { name: `Email`, value: `${body.email || 'None'}` },
                        { name: `Website`, value: `${body.blog || 'None'}` },
                        { name: `Creation date`, value: `${moment(body.created_at).format('LLLL')}` },
                        { name: `Followers`, value: `${body.followers}` },
                        { name: `Following`, value: `${body.following}` },
                    )
                    .setColor('BLUE')
                    .setTimestamp();

                interaction.followUp({ embeds: [embed] });
            })
            .catch(err => {
                interaction.followUp({
                    content: `GitHub user not found or the request failed.`,
                    ephemeral: true,
                });
                console.log(err);
            });
    },
};
