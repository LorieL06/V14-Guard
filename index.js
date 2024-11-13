const { Client, GatewayIntentBits, Partials, Collection } = require('discord.js');
const fs = require('fs');
const path = require('path');
const config = require('./config');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildPresences
    ],
    partials: [
        Partials.Channel,
        Partials.Message,
        Partials.User,
        Partials.GuildMember,
        Partials.Reaction
    ],
    allowedMentions: {
        parse: ['users', 'roles'],
        repliedUser: true
    }
});

client.commands = new Collection();

// Komut dosyalarını yükleme
// Komut yükleme kısmını şu şekilde değiştirelim
try {
    const commandsPath = path.join(__dirname, 'commands');
    console.log('Komutlar klasörü yolu:', commandsPath);
    
    if (!fs.existsSync(commandsPath)) {
        console.error('Komutlar klasörü bulunamadı!');
        return;
    }

    const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));
    console.log('Bulunan komut dosyaları:', commandFiles);

    for (const file of commandFiles) {
        const filePath = path.join(commandsPath, file);
        try {
            const command = require(filePath);
            
            // Komut yapısını kontrol et
            if ('name' in command && 'execute' in command) {
                client.commands.set(command.name, command);
                console.log(`✅ ${file} komutu başarıyla yüklendi`);
            } else {
                console.log(`❌ ${file} komut yapısı geçersiz`);
            }
        } catch (error) {
            console.error(`❌ ${file} yüklenirken hata:`, error);
        }
    }
} catch (error) {
    console.error('Komut dosyaları yüklenirken hata:', error);
}

// Guard dosyalarını yükleme
try {
    const guardFiles = fs.readdirSync(path.join(__dirname, 'guards')).filter(file => file.endsWith('.js'));
    for (const file of guardFiles) {
        require(path.join(__dirname, 'guards', file))(client);
        console.log(`${file} guard dosyası yüklendi`);
    }
} catch (error) {
    console.error('Guard dosyaları yüklenirken hata:', error);
}

client.once('ready', async () => {
    console.log(`${client.user.tag} olarak giriş yapıldı!`);
    try {
        await client.user.setActivity('Bot Aktif', { type: 'PLAYING' });
    } catch (error) {
        console.error('Aktivite ayarlanırken hata:', error);
    }
});

// Hata yönetimi fonksiyonu
const handleError = async (error, title) => {
    console.error(title, error);
    
    try {
        const logChannel = client.channels.cache.get(config.logChannelId);
        if (logChannel) {
            await logChannel.send({
                embeds: [{
                    title: title,
                    description: `Hata detayı:\n\`\`\`${error.message}\`\`\``,
                    color: 0xff0000,
                    timestamp: new Date()
                }]
            });
        }
    } catch (err) {
        console.error('Log kanalına mesaj gönderilirken hata:', err);
    }
};

// Hata yakalama olayları
process.on('unhandledRejection', error => {
    handleError(error, 'Yakalanmayan Promise Reddi');
});

process.on('uncaughtException', error => {
    handleError(error, 'Yakalanmayan İstisna');
    // Kritik hatalarda process'i güvenli bir şekilde kapatma
    process.exit(1);
});

client.on('error', error => {
    handleError(error, 'Discord İstemci Hatası');
});

// Bot tokenı ile giriş yapma
client.login(config.token).catch(error => {
    console.error('Bot giriş yaparken hata:', error);
    process.exit(1);
});