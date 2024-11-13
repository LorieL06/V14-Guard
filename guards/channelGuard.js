const config = require('../config');
const { EmbedBuilder } = require('discord.js');

module.exports = (client) => {
    client.on('channelDelete', async channel => {
        const guardSettings = client.guardSettings || {};
        if (!guardSettings.channelGuard) return;

        try {
            const audit = await channel.guild.fetchAuditLogs({
                type: 'CHANNEL_DELETE',
                limit: 1
            });
            const entry = audit.entries.first();
            
            if (!entry || config.owners.includes(entry.executor.id)) return;

            const newChannel = await channel.clone({
                name: channel.name,
                type: channel.type,
                topic: channel.topic,
                nsfw: channel.nsfw,
                parent: channel.parent,
                position: channel.position,
                permissionOverwrites: channel.permissionOverwrites.cache
            });

            if (config.protection.punishmentType === 'ban') {
                await channel.guild.members.ban(entry.executor.id, { 
                    reason: 'Guard | İzinsiz Kanal Silme' 
                });
            } else {
                await channel.guild.members.kick(entry.executor.id, 'Guard | İzinsiz Kanal Silme');
            }

            const logEmbed = new EmbedBuilder()
                .setTitle('Kanal Koruması')
                .setDescription(`
                    🔄 Silinen Kanal: ${channel.name}
                    👤 Silen Kişi: ${entry.executor.tag}
                    ✅ Yeni Kanal: ${newChannel.name}
                    ⚡ İşlem: Kanal geri oluşturuldu ve silen kişi cezalandırıldı
                `)
                .setColor('#00ff00')
                .setTimestamp();

            client.channels.cache.get(config.logChannelId).send({ embeds: [logEmbed] });
        } catch (error) {
            console.error('Kanal koruma hatası:', error);
            
            const errorEmbed = new EmbedBuilder()
                .setTitle('Hata Bildirimi')
                .setDescription(`Kanal koruma sisteminde bir hata oluştu:\n\`\`\`${error.message}\`\`\``)
                .setColor('#ff0000')
                .setTimestamp();

            client.channels.cache.get(config.logChannelId).send({ embeds: [errorEmbed] });
        }
    });
}