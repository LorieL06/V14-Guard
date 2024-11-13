const { EmbedBuilder, AuditLogEvent } = require('discord.js');
const config = require('../config.json');

module.exports = (client) => {
    // Emoji silme koruması
    client.on('emojiDelete', async emoji => {
        const logs = await emoji.guild.fetchAuditLogs({
            type: AuditLogEvent.EmojiDelete,
            limit: 1
        });
        const log = logs.entries.first();
        if (!log) return;

        const { executor } = log;
        if (executor.id === client.user.id) return;
        if (config.whitelist && config.whitelist.includes(executor.id)) return;

        try {
            // Emojiyi geri yükle
            const newEmoji = await emoji.guild.emojis.create({
                attachment: emoji.url,
                name: emoji.name
            });

            // Yetkiyi kaldır
            const member = await emoji.guild.members.fetch(executor.id);
            if (member) {
                await member.roles.set([]);
            }

            // Log gönder
            if (config.logChannelId) {
                const logChannel = client.channels.cache.get(config.logChannelId);
                if (logChannel) {
                    const embed = new EmbedBuilder()
                        .setColor('#ff0000')
                        .setTitle('❌ İzinsiz Emoji Silme')
                        .setDescription(`${executor.tag} izinsiz emoji silmeye çalıştı.`)
                        .addFields(
                            { name: 'Emoji', value: emoji.name },
                            { name: 'Yetkili', value: executor.tag },
                            { name: 'Yapılan İşlem', value: 'Emoji geri yüklendi ve yetkileri alındı' }
                        )
                        .setTimestamp();
                    await logChannel.send({ embeds: [embed] });
                }
            }
        } catch (error) {
            console.error('Emoji koruma hatası:', error);
        }
    });
};