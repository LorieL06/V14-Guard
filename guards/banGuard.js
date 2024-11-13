const { EmbedBuilder, AuditLogEvent } = require('discord.js');
const config = require('../config.json');

module.exports = (client) => {
    client.on('guildMemberAdd', async member => {
        if (!member.user.bot) return;

        const logs = await member.guild.fetchAuditLogs({
            type: AuditLogEvent.BotAdd,
            limit: 1
        });
        const log = logs.entries.first();
        if (!log) return;

        const { executor } = log;
        if (executor.id === client.user.id) return;
        if (config.whitelist && config.whitelist.includes(executor.id)) return;

        try {
            // Botu kickle
            await member.kick('İzinsiz bot ekleme');
            
            // Yetkiyi kaldır
            const execMember = await member.guild.members.fetch(executor.id);
            if (execMember) {
                await execMember.roles.set([]);
            }

            // Log gönder
            if (config.logChannelId) {
                const logChannel = client.channels.cache.get(config.logChannelId);
                if (logChannel) {
                    const embed = new EmbedBuilder()
                        .setColor('#ff0000')
                        .setTitle('❌ İzinsiz Bot Ekleme')
                        .setDescription(`${executor.tag} izinsiz bot eklemeye çalıştı.`)
                        .addFields(
                            { name: 'Bot', value: member.user.tag },
                            { name: 'Yetkili', value: executor.tag },
                            { name: 'Yapılan İşlem', value: 'Bot kicklendi ve yetkileri alındı' }
                        )
                        .setTimestamp();
                    await logChannel.send({ embeds: [embed] });
                }
            }
        } catch (error) {
            console.error('Bot koruma hatası:', error);
        }
    });
};