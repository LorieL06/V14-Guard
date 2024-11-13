const { EmbedBuilder, AuditLogEvent } = require('discord.js');
const config = require('../config.json');

module.exports = (client) => {
    client.on('guildMemberRemove', async member => {
        const logs = await member.guild.fetchAuditLogs({
            type: AuditLogEvent.MemberKick,
            limit: 1
        });
        const log = logs.entries.first();
        if (!log || log.createdTimestamp < (Date.now() - 5000)) return;

        const { executor } = log;
        if (executor.id === client.user.id) return;
        if (config.whitelist && config.whitelist.includes(executor.id)) return;

        try {
            // Kullanıcıyı geri davet et
            const invite = await member.guild.channels.cache.first().createInvite({
                maxAge: 86400,
                maxUses: 1
            });

            // Yetkiyi kaldır
            const execMember = await member.guild.members.fetch(executor.id);
            if (execMember) {
                await execMember.roles.set([]);
            }

            // DM üzerinden invite gönder
            try {
                await member.user.send(`İzinsiz Yetki kullanımı sonucu Guard Koruması Tetiklendi ve kicklendiniz! Geri gelmek için: ${invite.url}`);
            } catch (err) {
                console.log('DM gönderilemedi');
            }

            // Log gönder
            if (config.logChannelId) {
                const logChannel = client.channels.cache.get(config.logChannelId);
                if (logChannel) {
                    const embed = new EmbedBuilder()
                        .setColor('#ff0000')
                        .setTitle('❌ İzinsiz Kick İşlemi')
                        .setDescription(`${executor.tag} izinsiz kick atmaya çalıştı.`)
                        .addFields(
                            { name: 'Kicklenen Kullanıcı', value: member.user.tag },
                            { name: 'Yetkili', value: executor.tag },
                            { name: 'Yapılan İşlem', value: 'Davet linki oluşturuldu ve yetkileri alındı' }
                        )
                        .setTimestamp();
                    await logChannel.send({ embeds: [embed] });
                }
            }
        } catch (error) {
            console.error('Kick koruma hatası:', error);
        }
    });
};