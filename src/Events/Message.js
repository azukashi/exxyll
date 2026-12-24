const client = require('../../index');
const Levels = require('discord-xp');
const { hasPermissions } = require('../Utility/permissions');

const xpCooldowns = new Map();

client.on('messageCreate', async message => {
    const p = await client.prefix(message);
    if (message.author.bot || !message.guild || !p || !message.content.toLowerCase().startsWith(p)) return;

    const [cmd, ...args] = message.content.slice(p.length).trim().split(/ +/);
    if (!cmd) return;

    let command = client.commands.get(cmd.toLowerCase());
    if (!command) command = client.commands.get(client.aliases.get(cmd.toLowerCase()));
    if (!command) return;

    if (!hasPermissions(message.member, command.userperm)) {
        return message.reply({ content: `You need \`${command.userperm || 'SEND_MESSAGES'}\` permission.` });
    }
    if (!hasPermissions(message.guild.me, command.botperm)) {
        return message.reply({ content: `I need \`${command.botperm || 'SEND_MESSAGES'}\` permission.` });
    }

    const cooldownKey = `${message.guild.id}:${message.author.id}`;
    if ((xpCooldowns.get(cooldownKey) || 0) <= Date.now()) {
        xpCooldowns.set(cooldownKey, Date.now() + 60000);
        const random = Math.floor(Math.random() * 34) + 1;
        await Levels.appendXp(message.author.id, message.guild.id, random);
    }

    await command.run(client, message, args);
});
