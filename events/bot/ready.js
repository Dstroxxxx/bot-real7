const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, StringSelectMenuBuilder, ModalBuilder, TextInputBuilder} = require("discord.js")
const { JsonDatabase } = require("wio.db")
const Discord = require("discord.js")
const cfg = new JsonDatabase({ databasePath: "./json/configGlob.json"})
const dbs = new JsonDatabase({ databasePath: "./json/saldo.json"})
const dbc = new JsonDatabase({ databasePath: "./json/botconfig.json"})

module.exports = {
    name: "ready",
    run: async (client) => {
        const { execSync } = require('child_process');
        try {
            console.log('Baixando dependências...');
            execSync('npm install', { stdio: 'inherit' });
            console.log('Dependências baixadas com sucesso.');
        } catch (error) {
            console.error('Erro ao baixar dependências:', error);
            process.exit(1);
        }
        console.log(`👑 Zend Applications!(por pg7 da 15m) 👑 \n🤖 Bot logado em ${client.user.username}.\n👥 Tenho acesso à ${client.users.cache.size} pessoas.`)
        client.user.setPresence({
            activities: [{
                name: `bot vendas`,
                type: Discord.ActivityType["Watching"],
                url: "https://discord.gg/Tjf6xDRS"
            }]
        })
    }
}