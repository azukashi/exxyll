const { Client, Message, MessageEmbed } = require('discord.js');
const { fetchJson } = require('../../Utility/fetchJson');
const moment = require('moment');

module.exports = {
    name: 'github',
    description: 'Returns GitHub User Information',
    aliases: ['gh'],
    emoji: '🐈',
    userperm: ['SEND_MESSAGES'],
    botperm: ['SEND_MESSAGES'],
    /**
     * @param {Client} client
     * @param {Message} message
     * @param {String[]} args
     */
    run: async (client, message, args) => {
        const user = args.join(' ');
        if (!user)
            return message.reply({
                content: 'Please specify a GitHub username to search!',
            });
        fetchJson(`https://api.github.com/users/${encodeURIComponent(user)}`)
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

                message.channel.send({ embeds: [embed] });
            })
            .catch(err => {
                message.reply({
                    content: `GitHub user not found or the request failed.`,
                });
                console.log(err);
            });
    },
};
