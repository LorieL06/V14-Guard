const { EmbedBuilder, PermissionsBitField, AuditLogEvent } = require('discord.js');
const config = require('../config.json');

module.exports = (client) => {
    // Kanal oluşturma koruması
    client.on('channelCreate', async channel => {
        if (!channel.guild) return;

        const logs = await channel.guild.fetchAuditLogs({
            type: AuditLogEvent.ChannelCreate,
            limit: 1
        });
        const log = logs.entries.first();
        if (!log) return;

        const { executor } = log;
        if (executor.id === client.user.id) return;
        if (config.whitelist && config.whitelist.includes(executor.id)) return;

        try {
            // Kanalı sil
            await channel.delete();
            
            // Yetkiyi kaldır
            const member = await channel.guild.members.fetch(executor.id);
            if (member) {
                await member.roles.set([]);
            }

            // Log kanalına bilgi gönder
            if (config.logChannelId) {
                const logChannel = client.channels.cache.get(config.logChannelId);
                if (logChannel) {
                    const embed = new EmbedBuilder()
                        .setColor('#ff0000')
                        .setTitle('❌ İzinsiz Kanal Oluşturma')
                        .setDescription(`${executor.tag} izinsiz kanal oluşturmaya çalıştı.`)
                        .addFields(
                            { name: 'Kanal Adı', value: channel.name },
                            { name: 'Yetkili', value: executor.tag },
                            { name: 'Yapılan İşlem', value: 'Kanal silindi ve yetkileri alındı' }
                        )
                        .setTimestamp();
                    await logChannel.send({ embeds: [embed] });
                }
            }
        } catch (error) {
            console.error('Kanal koruma hatası:', error);
        }
    });

    // Kanal silme koruması
    client.on('channelDelete', async channel => {
        const logs = await channel.guild.fetchAuditLogs({
            type: AuditLogEvent.ChannelDelete,
            limit: 1
        });
        const log = logs.entries.first();
        if (!log) return;

        const { executor } = log;
        if (executor.id === client.user.id) return;
        if (config.whitelist && config.whitelist.includes(executor.id)) return;

        try {
            // Kanalı geri oluştur
            const newChannel = await channel.guild.channels.create({
                name: channel.name,
                type: channel.type,
                topic: channel.topic,
                position: channel.position,
                parent: channel.parent,
                permissionOverwrites: channel.permissionOverwrites.cache
            });

            // Yetkiyi kaldır
            const member = await channel.guild.members.fetch(executor.id);
            if (member) {
                await member.roles.set([]);
            }

            // Log gönder
            if (config.logChannelId) {
                const logChannel = client.channels.cache.get(config.logChannelId);
                if (logChannel) {
                    const embed = new EmbedBuilder()
                        .setColor('#ff0000')
                        .setTitle('❌ İzinsiz Kanal Silme')
                        .setDescription(`${executor.tag} izinsiz kanal silmeye çalıştı.`)
                        .addFields(
                            { name: 'Kanal', value: channel.name },
                            { name: 'Yetkili', value: executor.tag },
                            { name: 'Yapılan İşlem', value: 'Kanal geri açıldı ve yetkileri alındı' }
                        )
                        .setTimestamp();
                    await logChannel.send({ embeds: [embed] });
                }
            }
        } catch (error) {
            console.error('Kanal koruma hatası:', error);
        }
    });
};