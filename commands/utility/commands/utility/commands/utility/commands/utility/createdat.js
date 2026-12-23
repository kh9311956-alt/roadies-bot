const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('createdat')
        .setDescription('Check when a Discord account was created')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('Select a user')
                .setRequired(false)
        ),

    async execute(interaction) {
        const user = interaction.options.getUser('user') || interaction.user;

        const embed = new EmbedBuilder()
            .setColor('#5865F2')
            .setTitle('📅 Account Creation Information')
            .setThumbnail(user.displayAvatarURL({ size: 1024 }))
            .addFields(
                { name: 'Username', value: user.username, inline: true },
                { name: 'User ID', value: user.id, inline: true },
                { name: 'Created At', value: `<t:${Math.floor(user.createdTimestamp / 1000)}:F>`, inline: false },
                { name: 'Time Ago', value: `<t:${Math.floor(user.createdTimestamp / 1000)}:R>`, inline: false }
            )
            .setFooter({ text: 'ROADIES BOT' })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
