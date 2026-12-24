import { EmbedBuilder, Events } from 'discord.js';
import type { ExxyllClient } from '../types';

export const register = (client: ExxyllClient): void => {
    const qotdChannelId = process.env.QOTD_CHANNEL_ID || '1341024533728989285';
    const generalChannelId = process.env.GENERAL_CHANNEL_ID || '1335333906165137510';
    const answerChannelId = process.env.QOTD_ANSWER_CHANNEL_ID || '1341033772228935681';
    const roleId = process.env.QOTD_ROLE_ID || '1341021920715341885';

    client.on(Events.MessageCreate, async message => {
        try {
            if (message.channel.id === qotdChannelId) {
                const general = client.channels.cache.get(generalChannelId);
                if (!general?.isTextBased() || !('send' in general)) return;
                const embed = new EmbedBuilder()
                    .setAuthor({
                        name: message.author.username,
                        iconURL: message.author.displayAvatarURL({ size: 128 }),
                    })
                    .setTitle('New QOTD!')
                    .setDescription(
                        `Cek <#${qotdChannelId}> sekarang dan jawab pendapat kalian disini yaa! **Untuk menjawab, silahkan reply ke pesan ini dan pastikan mention menyala @ON**.\n> QOTD ini ditanyakan oleh <@${message.author.id}>.`,
                    )
                    .setColor('#DC50B3')
                    .setTimestamp();
                await general.send({
                    content: `<@&${roleId}> Ada QOTD baru nih. Yuk cek <#${qotdChannelId}> sekarang!`,
                    embeds: [embed],
                });
            } else if (message.channel.id === generalChannelId && client.user && message.mentions.has(client.user)) {
                const answer = client.channels.cache.get(answerChannelId);
                if (!answer?.isTextBased() || !('send' in answer)) return;
                const embed = new EmbedBuilder()
                    .setAuthor({
                        name: message.author.username,
                        iconURL: message.author.displayAvatarURL({ size: 128 }),
                    })
                    .setTitle('Jawaban QOTD baru!')
                    .setDescription(
                        `Kalo kata <@${message.author.id}> sih, katanya:\n> _"${message.content}"_.\n-${message.author.username}`,
                    )
                    .setColor('#DC50B3')
                    .setTimestamp();
                await answer.send({ embeds: [embed] });
            }
        } catch (err) {
            console.error(err);
        }
    });
};

export default register;
