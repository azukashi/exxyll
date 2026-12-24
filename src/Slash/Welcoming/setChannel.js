const { Client, CommandInteraction, MessageEmbed } = require('discord.js');
const Schema = require('../../Models/WelcomeChannel');

module.exports = {
    name: 'set-welcoming',
    description: 'Enable and set welcoming system',
    options: [
        {
            type: 7,
            name: 'channel',
            description: 'Channel to set',
            required: true,
        },
    ],
    userPermissions: ['MANAGE_GUILD'],
    userperm: ['MANAGE_GUILD'],
    botperm: ['MANAGE_GUILD'],
    /**
     * @param {Client} client
     * @param {CommandInteraction} interaction
     * @param {String[]} args
     */
    run: async (client, interaction, args) => {
        const [channelId] = args;
        const channel = client.channels.cache.get(channelId);
        if (!channel || channel.type !== 'GUILD_TEXT') {
            return interaction.followUp({
                content: 'Invalid channel. Please select a text channel!',
                ephemeral: true,
            });
        }
        try {
            await Schema.findOneAndUpdate(
                { Guild: interaction.guild.id },
                { Channel: channel.id },
                { upsert: true, new: true },
            );
        } catch (err) {
            console.log(err);
            return interaction.followUp({
                content: 'I could not save that welcome channel. Try again later.',
                ephemeral: true,
            });
        }
        interaction.followUp({ content: `<#${channel.id}> has been set as welcome channel!` });
    },
};
