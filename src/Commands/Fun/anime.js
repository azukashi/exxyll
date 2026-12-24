const { Client, Message, MessageEmbed } = require('discord.js');
const { fetchJson } = require('../../Utility/fetchJson');
const moment = require('moment');

module.exports = {
    name: 'anime',
    aliases: ['anime-search', 'search-anime'],
    description: 'Search details of anime',
    emoji: '<a:Peepo_WatchAnime:879957966797828187>',
    userperm: ['SEND_MESSAGES'],
    botperm: ['SEND_MESSAGES'],
    /**
     * @param {Client} client
     * @param {Message} message
     * @param {String[]} args
     */
    run: async (client, message, args) => {
        const query = args.join(' ');
        if (!query) return message.reply('Please specify a title to search!');
        fetchJson('https://api.jikan.moe/v4/anime', { q: query, limit: 1 })
            .then(body => {
                if (!body.data?.length) throw new Error('No results found');
                const title = body.data[0].title;
                const mal_url = body.data[0].url;
                const imgae = body.data[0].images.jpg.image_url;
                const synopsis = body.data[0].synopsis;
                const type = body.data[0].type;
                const episode = body.data[0].episodes;
                const score = body.data[0].score;
                const start_date = body.data[0].aired?.from;
                const rate = body.data[0].rating || 'Unknown';

                const embed = new MessageEmbed()
                    .setTitle(title)
                    .setURL(mal_url)
                    .setThumbnail(imgae)
                    .setDescription(synopsis || 'No synopsis available.')
                    .addFields(
                        { name: 'Type', value: type || 'Unknown' },
                        { name: 'Total episode', value: `${episode}` },
                        { name: 'Ratings (on MAL)', value: `${score}` },
                        { name: 'Release date', value: `${moment(start_date).format('LLLL')}` },
                        { name: 'Rate', value: rate },
                    )
                    .setColor('#800080')
                    .setFooter({
                        text: `Requested by : ${message.author.tag}`,
                        iconURL: message.author.displayAvatarURL({ dynamic: true }),
                    });

                message.channel.send({ embeds: [embed] });
            })
            .catch(err => {
                const embedd = new MessageEmbed()
                    .setDescription(`:x: | Not Found!\n\n\`\`\`js\n${err}\n\`\`\``)
                    .setColor('RED');
                message.channel.send({ embeds: [embedd] });
                console.log(err);
            });
    },
};
