const { REST, Routes } = require('discord.js');
const { clientId, guildId } = require('./config.json');
const fs = require('node:fs');
const path = require('node:path');

// Token yalnızca ortam değişkeninden okunur; asla dosyaya yazmayın
const token = process.env.DISCORD_TOKEN?.trim();
if (!token) {
    console.error('DISCORD_TOKEN ortam değişkeni tanımlı değil.');
    process.exit(1);
}

const commands = [];
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
    const command = require(`./commands/${file}`);
    if ('data' in command && 'execute' in command) {
        commands.push(command.data.toJSON());
    } else {
        console.log(`[UYARI] ${file} komut dosyasında data veya execute özelliği eksik.`);
    }
}

const rest = new REST().setToken(token);

(async () => {
    try {
        console.log(`${commands.length} komut yükleniyor...`);

        const data = await rest.put(
            Routes.applicationGuildCommands(clientId, guildId),
            { body: commands },
        );

        console.log(`${data.length} komut başarıyla yüklendi.`);
    } catch (error) {
        console.error(error);
    }
})();