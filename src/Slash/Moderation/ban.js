const { Client, CommandInteraction, MessageEmbed } = require('discord.js');
const { canModerate } = require('../../Utility/permissions');

module.exports = {
    name: 'ban',
    description: 'Ban a member from the server',
    options: [
        {
            type: 9,
            name: 'member',
            description: 'Member to ban',
            required: true,
        },
        {
            type: 3,
            name: 'reason',
            description: 'Reason why you want to ban this member',
        },
    ],
    userPermissions: ['BAN_MEMBERS'],
    userperm: ['BAN_MEMBERS'],
    botperm: ['BAN_MEMBERS'],
    /**
     * @param {Client} client
     * @param {CommandInteraction} interaction
     * @param {String[]} args
     */
    run: async (client, interaction, args) => {
        const [member, reason] = args;
        const memberFixed = await client.guilds.cache.get(interaction.guild.id).members.fetch(member);

        if (!canModerate(interaction.member, memberFixed))
            return interaction.followUp({
                content: 'You cannot ban a member with an equal or higher role.',
                ephemeral: true,
            });

        const reasonFixed = reason || 'No reason provided';
        const memberPfp = client.users.cache.get(memberFixed.id).displayAvatarURL({ size: 512, dynamic: true });
        const embed = new MessageEmbed()
            .setTitle(`Successfully banned ${memberFixed.user.username} from this server!`)
            .setThumbnail(memberPfp)
            .addFields(
                { name: 'Banned user', value: `<@${memberFixed.id}>` },
                { name: 'Moderator', value: `<@${interaction.user.id}>` },
                { name: 'Reason', value: reasonFixed },
            )
            .setTimestamp();

        try {
            await memberFixed.ban({ reason: reasonFixed });
        } catch (err) {
            console.log(err);
            return interaction.followUp({
                content: 'I could not ban that member. Check my role position and permissions.',
                ephemeral: true,
            });
        }
        interaction.followUp({ embeds: [embed] });
    },
};
