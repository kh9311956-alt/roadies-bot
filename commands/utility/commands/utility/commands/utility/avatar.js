const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('avatar')
        .setDescription('Show a user's avatar')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('Select a user')
                .setRequired(false)
        ),

    async execute(interaction) {
        const user = interaction.options.getUser('user') || interaction.user;

        const avatar = user.displayAvatarURL({
            size: 4096,
            extension: 'png'
        });

        const embed = new EmbedBuilder()
            .setColor('#5865F2')
            .setTitle(`${user.username}'s Avatar`)
            .setImage(avatar)
            .setDescription(`[Download Avatar](${avatar})`)
            .setFooter({ text: 'ROADIES BOT' })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
