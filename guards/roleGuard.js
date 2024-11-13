const { EmbedBuilder, PermissionsBitField, AuditLogEvent } = require('discord.js');
const config = require('../config.json');

module.exports = (client) => {
    // Rol oluşturma koruması
    client.on('roleCreate', async role => {
        const logs = await role.guild.fetchAuditLogs({
            type: AuditLogEvent.RoleCreate,
            limit: 1
        });
        const log = logs.entries.first();
        if (!log) return;

        const { executor } = log;
        if (executor.id === client.user.id) return;
        if (config.whitelist && config.whitelist.includes(executor.id)) return;

        try {
            // Rolü sil
            await role.delete();
            
            // Yetkiyi kaldır
            const member = await role.guild.members.fetch(executor.id);
            if (member) {
                await member.roles.set([]);
            }

            // Log gönder
            if (config.logChannelId) {
                const logChannel = client.channels.cache.get(config.logChannelId);
                if (logChannel) {
                    const embed = new EmbedBuilder()
                        .setColor('#ff0000')
                        .setTitle('❌ İzinsiz Rol Oluşturma')
                        .setDescription(`${executor.tag} izinsiz rol oluşturmaya çalıştı.`)
                        .addFields(
                            { name: 'Rol', value: role.name },
                            { name: 'Yetkili', value: executor.tag },
                            { name: 'Yapılan İşlem', value: 'Rol silindi ve yetkileri alındı' }
                        )
                        .setTimestamp();
                    await logChannel.send({ embeds: [embed] });
                }
            }
        } catch (error) {
            console.error('Rol koruma hatası:', error);
        }
    });

    // Rol silme koruması
    client.on('roleDelete', async role => {
        const logs = await role.guild.fetchAuditLogs({
            type: AuditLogEvent.RoleDelete,
            limit: 1
        });
        const log = logs.entries.first();
        if (!log) return;

        const { executor } = log;
        if (executor.id === client.user.id) return;
        if (config.whitelist && config.whitelist.includes(executor.id)) return;

        try {
            // Rolü geri oluştur
            const newRole = await role.guild.roles.create({
                name: role.name,
                color: role.color,
                hoist: role.hoist,
                position: role.position,
                permissions: role.permissions,
                mentionable: role.mentionable
            });

            // Yetkiyi kaldır
            const member = await role.guild.members.fetch(executor.id);
            if (member) {
                await member.roles.set([]);
            }

            // Log gönder
            if (config.logChannelId) {
                const logChannel = client.channels.cache.get(config.logChannelId);
                if (logChannel) {
                    const embed = new EmbedBuilder()
                        .setColor('#ff0000')
                        .setTitle('❌ İzinsiz Rol Silme')
                        .setDescription(`${executor.tag} izinsiz rol silmeye çalıştı.`)
                        .addFields(
                            { name: 'Rol', value: role.name },
                            { name: 'Yetkili', value: executor.tag },
                            { name: 'Yapılan İşlem', value: 'Rol geri açıldı ve yetkileri alındı' }
                        )
                        .setTimestamp();
                    await logChannel.send({ embeds: [embed] });
                }
            }
        } catch (error) {
            console.error('Rol koruma hatası:', error);
        }
    });
};