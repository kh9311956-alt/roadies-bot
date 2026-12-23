
const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('permissions')
        .setDescription('Check a member permissions')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('Select a member')
                .setRequired(false)
        ),

    async execute(interaction) {
        const user = interaction.options.getUser('user') || interaction.user;

        const member = await interaction.guild.members.fetch(user.id).catch(() => null);

        if (!member) {
            return interaction.reply({
                content: '❌ Member not found in this server.',
                ephemeral: true
            });
        }

        const permissions = member.permissions.toArray();

        const embed = new EmbedBuilder()
            .setColor('#5865F2')
            .setTitle(`🔐 ${user.username}'s Permissions`)
            .setThumbnail(user.displayAvatarURL({ size: 1024 }))
            .setDescription(
                permissions.length
                    ? permissions.map(permission => `• ${permission}`).join('\n')
                    : 'No permissions found.'
            )
            .setFooter({ text: 'ROADIES BOT' })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
