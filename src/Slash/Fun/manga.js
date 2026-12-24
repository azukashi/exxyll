const { CommandInteraction, Client, MessageEmbed } = require('discord.js');
const { fetchJson } = require('../../Utility/fetchJson');
const moment = require('moment');

module.exports = {
    name: 'manga',
    description: 'Search details about manga',
    options: [
        {
            type: 3,
            name: 'title',
            description: 'Title of the manga',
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
        const [title] = args;
        fetchJson('https://api.jikan.moe/v4/manga', { q: title, limit: 1 })
            .then(body => {
                if (!body.data?.length) throw new Error('No results found');
                const title = body.data[0].title;
                const mal_url = body.data[0].url;
                const imgae = body.data[0].images.jpg.image_url;
                const synopsis = body.data[0].synopsis;
                const type = body.data[0].type;
                const chapters = body.data[0].chapters;
                const volumes = body.data[0].volumes;
                const score = body.data[0].score;
                const start_date = body.data[0].published?.from;

                const embed = new MessageEmbed()
                    .setTitle(title)
                    .setURL(mal_url)
                    .setThumbnail(imgae)
                    .setDescription(synopsis || 'No synopsis available.')
                    .addFields(
                        { name: 'Type', value: type || 'Unknown' },
                        { name: 'Total chapters', value: `${chapters}` },
                        { name: 'Total volumes', value: `${volumes}` },
                        { name: 'Ratings (on MAL)', value: `${score}` },
                        { name: 'Release date', value: `${moment(start_date).format('LLLL')}` },
                    )
                    .setFooter({
                        text: `Requested by : ${interaction.user.tag}`,
                        iconURL: interaction.user.displayAvatarURL({ dynamic: true }),
                    });

                interaction.followUp({ embeds: [embed] });
            })
            .catch(err => {
                const errembed = new MessageEmbed()
                    .setDescription(
                        `<:tickNo:863367014092898314> | That manga isn't found!\n\n\`\`\`js\n${err}\n\`\`\``,
                    )
                    .setColor('RED');
                interaction.followUp({ embeds: [errembed] });
            });
    },
};
