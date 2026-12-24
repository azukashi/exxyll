const { CommandInteraction, Client, MessageEmbed, MessageActionRow, MessageSelectMenu } = require('discord.js');

module.exports = {
    name: 'help',
    description: 'Show Help List Commands',
    options: [],
    userperm: 'SEND_MESSAGES',
    botperm: 'SEND_MESSAGES',
    /**
     * @param {Client} client
     * @param {CommandInteraction} interaction
     * @param {String[]} args
     */
    run: async (client, interaction, args) => {
        try {
            const emojis = {
                config: '⚙️',
                developer: '🔧',
                fun: '😅',
                games: '🎮',
                guild: '📫',
                info: 'ℹ️',
                levelling: '⏫',
                moderation: '⚒️',
                owner: '👑',
                search: '🔍',
                user: '👤',
                utility: '📀',
                welcoming: '👋',
            };
            const directories = [...new Set(client.commands.map(cmd => cmd.directory))].filter(
                dir => dir !== 'Owner' || interaction.user.id === process.env.OWNERID,
            );

            const formatString = str => `${str[0].toUpperCase()}${str.slice(1).toLowerCase()}`;

            const categories = directories.map(dir => {
                const getCommands = client.commands
                    .filter(cmd => cmd.directory === dir)
                    .map(cmd => {
                        return {
                            name: cmd.name || 'No Name',
                            description: cmd.description || 'No Description Provided',
                            emoji: cmd.emoji || '',
                        };
                    });

                return {
                    directory: formatString(dir),
                    commands: getCommands,
                };
            });

            const embed = new MessageEmbed()
                .setTitle('Exxyll Help Desk')
                .setThumbnail(client.user.displayAvatarURL({ size: 512 }))
                .setDescription(
                    'Please choose a category in the dropdown menu!\n\nFor information about usage, or something about commands, You can [Read the Docs](https://github.com/azukashi/exxyll) for more info!',
                )
                .setColor('BLUE');

            const components = state => [
                new MessageActionRow().addComponents(
                    new MessageSelectMenu()
                        .setCustomId('help-menu')
                        .setPlaceholder('Please select a category')
                        .setDisabled(state)
                        .addOptions(
                            categories.map(cmd => {
                                return {
                                    label: cmd.directory,
                                    value: cmd.directory.toLowerCase(),
                                    description: `Commands from ${cmd.directory} category`,
                                    emoji: emojis[cmd.directory.toLowerCase()] || null,
                                };
                            }),
                        ),
                ),
            ];

            const initialMessage = await interaction.followUp({
                embeds: [embed],
                components: components(false),
            });

            const filter = componentInteraction => componentInteraction.user.id === interaction.user.id;

            const collector = interaction.channel.createMessageComponentCollector({
                filter,
                componentType: 'SELECT_MENU',
                time: 120000,
            });

            collector.on('collect', interaction => {
                const [directory] = interaction.values;
                const category = categories.find(x => x.directory.toLowerCase() === directory);

                const categoryEmbed = new MessageEmbed()
                    .setTitle(`${emojis[directory.toLowerCase()]} ${formatString(directory)} Commands`)
                    .setDescription(`Here are the list of commands!`)
                    .setColor('BLUE')
                    .addFields(
                        category.commands.map(cmd => {
                            return {
                                name: `${cmd.emoji} \`${cmd.name}\``,
                                value: cmd.description,
                                inline: true,
                            };
                        }),
                    )
                    .setTimestamp();

                interaction.update({ embeds: [categoryEmbed] });
            });

            collector.on('end', () => {
                initialMessage.edit({ components: components(true) }).catch(() => {});
            });
        } catch (err) {
            interaction.followUp({
                content: 'Uh oh! Something unexpected happened. Try running the command again!',
                ephemeral: true,
            });
            console.log(err);
        }
    },
};
