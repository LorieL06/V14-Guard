const { EmbedBuilder, AuditLogEvent } = require('discord.js');
const config = require('../config.json');

module.exports = (client) => {
    // Sunucu ayarları değişiklik koruması
    client.on('guildUpdate', async (oldGuild, newGuild) => {
        const logs = await newGuild.fetchAuditLogs({
            type: AuditLogEvent.GuildUpdate,
            limit: 1
        });
        const log = logs.entries.first();
        if (!log) return;

        const { executor } = log;
        if (executor.id === client.user.id) return;
        if (config.whitelist && config.whitelist.includes(executor.id)) return;

        try {
            // Değişiklikleri geri al
            const changes = [];

            if (oldGuild.name !== newGuild.name) {
                await newGuild.setName(oldGuild.name);
                changes.push('Sunucu adı');
            }

            if (oldGuild.iconURL() !== newGuild.iconURL()) {
                await newGuild.setIcon(oldGuild.iconURL());
                changes.push('Sunucu ikonu');
            }

            if (oldGuild.bannerURL() !== newGuild.bannerURL()) {
                await newGuild.setBanner(oldGuild.bannerURL());
                changes.push('Sunucu bannerı');
            }

            // Yetkiyi kaldır
            const member = await newGuild.members.fetch(executor.id);
            if (member) {
                await member.roles.set([]);
            }

            // Log gönder
            if (config.logChannelId) {
                const logChannel = client.channels.cache.get(config.logChannelId);
                if (logChannel) {
                    const embed = new EmbedBuilder()
                        .setColor('#ff0000')
                        .setTitle('❌ İzinsiz Sunucu Ayarı Değişikliği')
                        .setDescription(`${executor.tag} izinsiz sunucu ayarlarını değiştirmeye çalıştı.`)
                        .addFields(
                            { name: 'Değiştirilen Ayarlar', value: changes.join(', ') },
                            { name: 'Yetkili', value: executor.tag },
                            { name: 'Yapılan İşlem', value: 'Değişiklikler geri alındı ve yetkileri alındı' }
                        )
                        .setTimestamp();
                    await logChannel.send({ embeds: [embed] });
                }
            }
        } catch (error) {
            console.error('Sunucu koruma hatası:', error);
        }
    });
};