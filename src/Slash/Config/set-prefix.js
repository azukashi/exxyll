const { Client, CommandInteraction, MessageEmbed } = require('discord.js');
const prefixSchema = require('../../Models/Prefix');

module.exports = {
    name: 'set-prefix',
    description: 'Set default prefix for this server',
    options: [
        {
            type: 3,
            name: 'new_prefix',
            description: 'Type new default prefix here',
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
        const [prefix] = args;
        if (!prefix || prefix.length > 5 || /\s/.test(prefix)) {
            return interaction.followUp({
                content: 'Please specify a prefix of at most 5 characters, without spaces.',
                ephemeral: true,
            });
        }
        try {
            await prefixSchema.findOneAndUpdate(
                { Guild: interaction.guild.id },
                { Prefix: prefix },
                { upsert: true, new: true },
            );
            client.prefixCache?.delete(interaction.guild.id);
        } catch (err) {
            console.log(err);
            return interaction.followUp({ content: 'I could not save that prefix. Try again later.', ephemeral: true });
        }
        interaction.followUp({ content: `Prefix has been updated to **${prefix}**` });
    },
};
