const { EmbedBuilder, PermissionsBitField } = require('discord.js');
const config = require('../config.json');

module.exports = (client) => {
    client.on('messageCreate', async message => {
        if (!message.guild || message.author.bot) return;

        // Kötü sözcük kontrolü
        const badWords = ['mal', 'piç','aptal','aptal evladı','orospu','orospu evladı','amk','aq','siktir','amına','amk']; // Kötü kelimeleri buraya ekleyin
        const containsBadWord = badWords.some(word => 
            message.content.toLowerCase().includes(word.toLowerCase())
        );

        // Link kontrolü
        const containsLink = /(https?:\/\/[^\s]+)/g.test(message.content);

        // Spam kontrolü
        const spamDetected = false; // Burada spam kontrolü yapabilirsiniz

        if (containsBadWord || (containsLink && !message.member.permissions.has(PermissionsBitField.Flags.Administrator)) || spamDetected) {
            try {
                // Mesajı sil
                await message.delete();

                // Uyarı mesajı
                const warning = await message.channel.send({
                    embeds: [
                        new EmbedBuilder()
                            .setColor('#ff0000')
                            .setTitle('⚠️ Uyarı')
                            .setDescription(`${message.author}, uygunsuz içerik tespit edildi!`)
                            .setTimestamp()
                    ]
                });

                // Uyarı mesajını 5 saniye sonra sil
                setTimeout(() => warning.delete().catch(() => {}), 5000);

                // Log gönder
                if (config.logChannelId) {
                    const logChannel = client.channels.cache.get(config.logChannelId);
                    if (logChannel) {
                        const embed = new EmbedBuilder()
                            .setColor('#ff0000')
                            .setTitle('⚠️ Uygunsuz İçerik')
                            .setDescription(`${message.author.tag} uygunsuz içerik gönderdi.`)
                            .addFields(
                                { name: 'Kanal', value: message.channel.name },
                                { name: 'İçerik', value: message.content || 'Mesaj içeriği alınamadı' },
                                { name: 'Sebep', value: containsBadWord ? 'Kötü sözcük' : containsLink ? 'İzinsiz link' : 'Spam' }
                            )
                            .setTimestamp();
                        await logChannel.send({ embeds: [embed] });
                    }
                }
            } catch (error) {
                console.error('Mesaj koruma hatası:', error);
            }
        }
    });
};