const { ApplicationCommandOptionType } = require('discord.js');
const config = require('../config');

module.exports = {
    name: 'durum',
    description: 'Bot durumunu değiştirir',
    options: [{
        name: 'text',
        description: 'Yeni durum yazısı',
        type: ApplicationCommandOptionType.String,
        required: true
    }],
    async execute(interaction) {
        if (!config.owners.includes(interaction.user.id)) {
            return interaction.reply({
                content: 'Bu komutu kullanmak için yetkiniz yok!',
                ephemeral: true
            });
        }

        const newStatus = interaction.options.getString('text');
        await interaction.client.user.setPresence({
            activities: [{
                name: newStatus,
                type: config.status.type
            }],
            status: config.status.status
        });

        await interaction.reply({
            content: '✅ Bot durumu başarıyla güncellendi!',
            ephemeral: true
        });
    }
};