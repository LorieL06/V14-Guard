const { EmbedBuilder, AuditLogEvent } = require('discord.js');
const config = require('../config.json');

module.exports = (client) => {
    client.on('webhookUpdate', async channel => {
        const logs = await channel.guild.fetchAuditLogs({
            type: AuditLogEvent.WebhookCreate,
            limit: 1
        });
        const log = logs.entries.first();
        if (!log) return;

        const { executor } = log;
        if (executor.id === client.user.id) return;
        if (config.whitelist && config.whitelist.includes(executor.id)) return;

        try {
            // Webhookları getir ve sil
            const webhooks = await channel.fetchWebhooks();
            webhooks.forEach(async webhook => {
                if (webhook.owner.id === executor.id) {
                    await webhook.delete();
                }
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
                        .setTitle('❌ İzinsiz Webhook Oluşturma')
                        .setDescription(`${executor.tag} izinsiz webhook oluşturmaya çalıştı.`)
                        .addFields(
                            { name: 'Kanal', value: channel.name },
                            { name: 'Yetkili', value: executor.tag },
                            { name: 'Yapılan İşlem', value: 'Webhook silindi ve yetkileri alındı' }
                        )
                        .setTimestamp();
                    await logChannel.send({ embeds: [embed] });
                }
            }
        } catch (error) {
            console.error('Webhook koruma hatası:', error);
        }
    });
};