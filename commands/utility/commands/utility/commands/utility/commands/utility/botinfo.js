const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('botinfo')
        .setDescription('Display bot information'),

    async execute(interaction) {
        const client = interaction.client;

        const embed = new EmbedBuilder()
            .setColor('#5865F2')
            .setTitle('🤖 ROADIES BOT Information')
            .setThumbnail(client.user.displayAvatarURL({ size: 1024 }))
            .addFields(
                { name: 'Bot Name', value: client.user.username, inline: true },
                { name: 'Bot ID', value: client.user.id, inline: true },
                { name: 'Servers', value: `${client.guilds.cache.size}`, inline: true },
                { name: 'Users', value: `${client.guilds.cache.reduce((total, guild) => total + guild.memberCount, 0)}`, inline: true },
                { name: 'Commands', value: `${client.commands?.size || 0}`, inline: true },
                { name: 'Library', value: 'Discord.js v14', inline: true }
            )
            .setFooter({ text: 'ROADIES BOT • All-in-One Bot' })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
