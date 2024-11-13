const config = require('../config');
const { EmbedBuilder } = require('discord.js');

module.exports = (client) => {
    client.on('roleDelete', async role => {
        const guardSettings = client.guardSettings || {};
        if (!guardSettings.roleGuard) return;

        try {
            const audit = await role.guild.fetchAuditLogs({
                type: 'ROLE_DELETE',
                limit: 1
            });
            const entry = audit.entries.first();

            if (!entry || config.owners.includes(entry.executor.id)) return;

            const newRole = await role.guild.roles.create({
                name: role.name,
                color: role.color,
                hoist: role.hoist,
                position: role.position,
                permissions: role.permissions,
                mentionable: role.mentionable
            });

            if (config.protection.punishmentType === 'ban') {
                await role.guild.members.ban(entry.executor.id, {
                    reason: 'Guard | İzinsiz Rol Silme'
                });
            } else {
                await role.guild.members.kick(entry.executor.id, 'Guard | İzinsiz Rol Silme');
            }

            const logEmbed = new EmbedBuilder()
                .setTitle('Rol Koruması')
                .setDescription(`
                    🔄 Silinen Rol: ${role.name}
                    👤 Silen Kişi: ${entry.executor.tag}
                    ✅ Yeni Rol: ${newRole.name}
                    ⚡ İşlem: Rol geri oluşturuldu ve silen kişi cezalandırıldı
                `)
                .setColor('#00ff00')
                .setTimestamp();

            client.channels.cache.get(config.logChannelId).send({ embeds: [logEmbed] });
        } catch (error) {
            console.error('Rol koruma hatası:', error);

            const errorEmbed = new EmbedBuilder()
                .setTitle('Hata Bildirimi')
                .setDescription(`Rol koruma sisteminde bir hata oluştu:\n\`\`\`${error.message}\`\`\``)
                .setColor('#ff0000')
                .setTimestamp();

            client.channels.cache.get(config.logChannelId).send({ embeds: [errorEmbed] });
        }
    });
};