const { CommandInteraction, Client, MessageAttachment } = require('discord.js');
const Levels = require('discord-xp');
const { RankCardBuilder, Font } = require('canvacord');

Font.loadDefault();

module.exports = {
    name: 'rank',
    description: 'See your current ranking at the levelling system',
    userperm: 'SEND_MESSAGES',
    botperm: 'SEND_MESSAGES',
    /**
     * @param {Client} client
     * @param {CommandInteraction} interaction
     * @param {String[]} args
     */
    run: async (client, interaction, args) => {
        let member = interaction.user;

        const target = await Levels.fetch(member.id, interaction.guild.id);
        if (!target)
            return interaction.followUp({
                content: `${member.tag} doesn't have any xp so far. Start chatting to gain xp.`,
            });

        const reqXP = Levels.xpFor(parseInt(target.level) + 1);

        try {
            const data = await new RankCardBuilder()
                .setAvatar(member.displayAvatarURL({ dynamic: true, format: 'png' }))
                .setCurrentXP(target.xp)
                .setRequiredXP(reqXP)
                .setLevel(target.level)
                .setRank(1)
                .setBackground('https://images-na.ssl-images-amazon.com/images/I/61qBaKk%2B88L._SL1000_.jpg')
                .setUsername(member.username)
                .setDisplayName(member.username)
                .build({ format: 'png' });
            interaction.followUp({ files: [new MessageAttachment(data, 'rank.png')] });
        } catch (err) {
            console.log(err);
            interaction.followUp({ content: 'I could not build that rank card. Try again later.', ephemeral: true });
        }
    },
};
