const { Client, GatewayIntentBits, Partials, Collection } = require('discord.js');
const fs = require('fs');
const path = require('path');

// Token yalnızca ortam değişkeninden okunur; asla dosyaya yazmayın
const token = process.env.DISCORD_TOKEN?.trim();
if (!token) {
    console.error('DISCORD_TOKEN ortam değişkeni tanımlı değil.');
    process.exit(1);
}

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
    ]
});

client.commands = new Collection();

// Komutları yükle
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
    const filePath = path.join(commandsPath, file);
    const command = require(filePath);
    if ('data' in command && 'execute' in command) {
        client.commands.set(command.data.name, command);
        console.log(`/${command.data.name} komutu yüklendi`);
    } else {
        console.log(`[UYARI] ${filePath} komut dosyasında data veya execute özelliği eksik.`);
    }
}

// Guard sistemini yükle
const guardFiles = fs.readdirSync('./guards').filter(file => file.endsWith('.js'));
for (const file of guardFiles) {
    require(`./guards/${file}`)(client);
    console.log(`${file} guard modülü yüklendi`);
}

// Slash komut handler
client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand()) return;

    const command = client.commands.get(interaction.commandName);
    if (!command) return;

    try {
        await command.execute(interaction);
    } catch (error) {
        console.error(error);
        const errorMessage = { 
            content: 'Komutu çalıştırırken bir hata oluştu!',
            ephemeral: true 
        };
        
        if (interaction.replied || interaction.deferred) {
            await interaction.followUp(errorMessage);
        } else {
            await interaction.reply(errorMessage);
        }
    }
});

// Bot hazır olduğunda
client.once('ready', async () => {
    console.log(`${client.user.tag} olarak giriş yapıldı!`);
    
    try {
        // Bot durumunu ayarla
        await client.user.setPresence({
            activities: [{ 
                name: 'www.riosting.com',
                type: 3 // WATCHING
            }],
            status: 'dnd'
        });
    } catch (error) {
        console.error('Durum ayarlanırken hata:', error);
    }
});

// Hata yakalama
process.on('unhandledRejection', error => {
    console.error('Yakalanmayan Promise Reddi:', error);
});

process.on('uncaughtException', error => {
    console.error('Yakalanmayan Hata:', error);
});

client.login(token);