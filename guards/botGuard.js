const config = require('../config');
const { EmbedBuilder } = require('discord.js');

module.exports = (client) => {
    client.on('guildMemberAdd', async member => {
        const guardSettings = client.guardSettings || {};
        if (!guardSettings.botGuard) return;

        try {
            if (member.user.bot) {
                await member.kick('Guard | İzinsiz Bot Ekleme');

                const logEmbed = new EmbedBuilder()
                    .setTitle('Bot Koruması')
                    .setDescription(`
                        🤖 Eklenen Bot: ${member.user.tag}
                        ⚡ İşlem: Bot sunucudan atıldı
                    `)
                    .setColor('#00ff00')
                    .setTimestamp();

                client.channels.cache.get(config.logChannelId).send({ embeds: [logEmbed] });
            }
        } catch (error) {
            console.error('Bot koruma hatası:', error);

            const errorEmbed = new EmbedBuilder()
                .setTitle('Hata Bildirimi')
                .setDescription(`Bot koruma sisteminde bir hata oluştu:\n\`\`\`${error.message}\`\`\``)
                .setColor('#ff0000')
                .setTimestamp();

            client.channels.cache.get(config.logChannelId).send({ embeds: [errorEmbed] });
        }
    });
};