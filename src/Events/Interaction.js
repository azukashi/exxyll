const client = require('../../index');
const { hasPermissions } = require('../Utility/permissions');

client.on('interactionCreate', async interaction => {
    if (!interaction.isCommand() && !interaction.isContextMenu()) return;

    const command = client.slashCommands.get(interaction.commandName);
    if (!command) {
        return interaction.reply({ content: 'That command is not available.', ephemeral: true });
    }

    if (!hasPermissions(interaction.member, command.userperm)) {
        return interaction.reply({
            content: `You need \`${command.userperm || 'SEND_MESSAGES'}\` permission.`,
            ephemeral: true,
        });
    }
    if (!hasPermissions(interaction.guild?.me, command.botperm)) {
        return interaction.reply({
            content: `I need \`${command.botperm || 'SEND_MESSAGES'}\` permission.`,
            ephemeral: true,
        });
    }

    await interaction.deferReply();

    if (interaction.isContextMenu()) {
        await command.run(client, interaction);
        return;
    }

    const args = interaction.options.data.map(option => option.value);
    await command.run(client, interaction, args);
});
