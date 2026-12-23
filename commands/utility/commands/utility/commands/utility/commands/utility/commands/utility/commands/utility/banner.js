const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('banner')
        .setDescription('Show a user profile banner')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('Select a user')
                .setRequired(false)
        ),

    async execute(interaction) {
        const target = interaction.options.getUser('user') || interaction.user;

        const user = await interaction.client.users.fetch(target.id, {
            force: true
        });

        if (!user.banner) {
            return interaction.reply({
                content: '❌ This user does not have a profile banner.',
                ephemeral: true
            });
        }

        const banner = user.bannerURL({
            size: 4096,
            extension: 'png'
        });

        const embed = new EmbedBuilder()
            .setColor('#5865F2')
            .setTitle(`${user.username}'s Banner`)
            .setImage(banner)
            .setDescription(`[View Banner](${banner})`)
            .setFooter({ text: 'ROADIES BOT' })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
