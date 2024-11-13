const config = require('../config');
const { EmbedBuilder } = require('discord.js');

module.exports = (client) => {
    client.on('emojiDelete', async emoji => {
        const guardSettings = client.guardSettings || {};
        if (!guardSettings.emojiGuard) return;

        try {
            const audit = await emoji.guild.fetchAuditLogs({
                type: 'EMOJI_DELETE',
                limit: 1
            });
            const entry = audit.entries.first();

            if (!entry || config.owners.includes(entry.executor.id)) return;

            const newEmoji = await emoji.guild.emojis.create({
                attachment: emoji.url,
                name: emoji.name,
                roles: emoji.roles.cache
            });

            if (config.protection.punishmentType === 'ban') {
                await emoji.guild.members.ban(entry.executor.id, {
                    reason: 'Guard | İzinsiz Emoji Silme'
                });
            } else {
                await emoji.guild.members.kick(entry.executor.id, 'Guard | İzinsiz Emoji Silme');
            }

            const logEmbed = new EmbedBuilder()
                .setTitle('Emoji Koruması')
                .setDescription(`
                    😀 Silinen Emoji: ${emoji.name}
                    👤 Silen Kişi: ${entry.executor.tag}
                    ✅ Yeni Emoji: ${newEmoji.name}
                `)
                .setColor('#00ff00')
                .setTimestamp();

            client.channels.cache.get(config.logChannelId).send({ embeds: [logEmbed] });
        } catch (error) {
            console.error('Emoji koruma hatası:', error);

            const errorEmbed = new EmbedBuilder()
                .setTitle('Hata Bildirimi')
                .setDescription(`Emoji koruma sisteminde bir hata oluştu:\n\`\`\`${error.message}\`\`\``)
                .setColor('#ff0000')
                .setTimestamp();

            client.channels.cache.get(config.logChannelId).send({ embeds: [errorEmbed] });
        }
    });
};