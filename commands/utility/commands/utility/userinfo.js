const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('userinfo')
        .setDescription('Display user information')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('Select a user')
                .setRequired(false)
        ),

    async execute(interaction) {
        const user = interaction.options.getUser('user') || interaction.user;
        const member = await interaction.guild.members.fetch(user.id).catch(() => null);

        const embed = new EmbedBuilder()
            .setColor('#5865F2')
            .setTitle('👤 User Information')
            .setThumbnail(user.displayAvatarURL({ size: 1024 }))
            .addFields(
                { name: 'Username', value: user.username, inline: true },
                { name: 'Display Name', value: user.globalName || 'None', inline: true },
                { name: 'User ID', value: user.id, inline: false },
                { name: 'Account Created', value: `<t:${Math.floor(user.createdTimestamp / 1000)}:R>`, inline: true },
                { name: 'Server Joined', value: member ? `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>` : 'Not available', inline: true },
                { name: 'Bot Account', value: user.bot ? 'Yes' : 'No', inline: true }
            )
            .setFooter({ text: 'ROADIES BOT' })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
