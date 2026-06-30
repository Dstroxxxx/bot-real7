const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, StringSelectMenuBuilder, ModalBuilder, TextInputBuilder} = require("discord.js")
const { JsonDatabase } = require("../../Lib/JsonDatabase")
const Discord = require("discord.js")
const cfg = new JsonDatabase({ databasePath: "./json/configGlob.json"})
const dbs = new JsonDatabase({ databasePath: "./json/saldo.json"})
const dbc = new JsonDatabase({ databasePath: "./json/botconfig.json"})

module.exports = {
    name: "ready",
    run: async (client) => {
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