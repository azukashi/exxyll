const { Client, Message, MessageEmbed } = require('discord.js');
const { canModerate } = require('../../Utility/permissions');

module.exports = {
    name: 'kick',
    description: 'Kick a user from the server',
    aliases: [],
    emoji: '⛏️',
    userperm: ['KICK_MEMBERS', 'SEND_MESSAGES'],
    botperm: ['KICK_MEMBERS', 'SEND_MESSAGES'],
    /**
     * @param {Client} client
     * @param {Message} message
     * @param {String[]} args
     */
    run: async (client, message, args) => {
        const member = message.mentions.members.first();
        if (!member) return message.reply({ content: 'Please mention a member to kick!' });

        if (!canModerate(message.member, member))
            return message.reply({ content: 'You cannot kick a member with an equal or higher role.' });

        const reason = args.slice(1).join(' ') || 'No Reason Provided';
        const memberPfp = client.users.cache.get(member.id).displayAvatarURL({ size: 512, dynamic: true });
        const embed = new MessageEmbed()
            .setTitle(`Successfully kicked ${member.user.username} from this server!`)
            .setThumbnail(memberPfp)
            .addFields(
                { name: 'Kicked user', value: `<@${member.id}>` },
                { name: 'Moderator', value: `<@${message.author.id}>` },
                { name: 'Reason', value: reason },
            )
            .setColor('RED')
            .setTimestamp();

        try {
            await member.kick({ reason });
        } catch (err) {
            console.log(err);
            return message.reply({ content: 'I could not kick that member. Check my role position and permissions.' });
        }
        message.channel.send({ embeds: [embed] });
    },
};
