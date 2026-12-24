const { Client, CommandInteraction, MessageEmbed } = require('discord.js');
const ms = require('ms');

module.exports = {
    name: 'remind',
    description: 'Reminds you at specified time about what you want to do',
    options: [
        {
            type: 3,
            name: 'time',
            description: 'Set the time. Second (s), Minutes (m), Hours (h), Days (d)',
            required: true,
        },
        {
            type: 3,
            name: 'todo',
            description: 'Things that you want to do',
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
        const [time, todo] = args;
        if (todo.length > 500) {
            return interaction.followUp({ content: 'Maximum reminder length is 500 characters.', ephemeral: true });
        }
        const duration = ms(time);
        if (!duration || duration < 1000 || duration > 7 * 24 * 60 * 60 * 1000) {
            return interaction.followUp({
                content: 'Please set a duration between 1 second and 7 days, for example `10m`.',
                ephemeral: true,
            });
        }

        const setreminderembed = new MessageEmbed()
            .setColor('BLUE')
            .setTitle('Reminder Set!')
            .setThumbnail(interaction.user.displayAvatarURL({ dynamic: true }))
            .setDescription(`Successfully set <@${interaction.user.id}> a reminder!`)
            .addFields({ name: '⌛ Reminded in', value: `\`${time}\`` }, { name: '👥 Reminder', value: `${todo}` })
            .setTimestamp();

        interaction.followUp({ embeds: [setreminderembed] });

        setTimeout(async () => {
            interaction.channel.send({
                content: `<@${interaction.user.id}> Reminder Timeout!`,
                allowedMentions: { users: [interaction.user.id] },
            });

            const alertembed = new MessageEmbed()
                .setColor('#FF0000')
                .setTitle('Reminder Alert!')
                .setThumbnail(interaction.user.displayAvatarURL({ dynamic: true }))
                .setDescription(`Hey, <@${interaction.user.id}>! Your reminder is timeout!`)
                .addFields({ name: '⌛ Reminder ⌛', value: `\`${todo}\`` })
                .setTimestamp();

            interaction.channel.send({ embeds: [alertembed] });
        }, duration);
    },
};
