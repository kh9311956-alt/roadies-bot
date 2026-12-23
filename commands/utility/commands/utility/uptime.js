const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('uptime')
        .setDescription('Check how long the bot has been online'),

    async execute(interaction) {
        const uptime = interaction.client.uptime;

        const days = Math.floor(uptime / 86400000);
        const hours = Math.floor(uptime / 3600000) % 24;
        const minutes = Math.floor(uptime / 60000) % 60;
        const seconds = Math.floor(uptime / 1000) % 60;

        const embed = new EmbedBuilder()
            .setColor('#5865F2')
            .setTitle('🤖 Bot Uptime')
            .setDescription(
                `**${days}** Days **${hours}** Hours\n` +
                `**${minutes}** Minutes **${seconds}** Seconds`
            )
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
