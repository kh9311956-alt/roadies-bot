const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('rolelist')
        .setDescription('Display all server roles'),

    async execute(interaction) {
        const roles = interaction.guild.roles.cache
            .filter(role => role.id !== interaction.guild.id)
            .sort((a, b) => b.position - a.position);

        const roleNames = roles.map(role => role.toString());

        const embed = new EmbedBuilder()
            .setColor('#5865F2')
            .setTitle('🎭 Server Role List')
            .setDescription(
                roleNames.length
                    ? roleNames.join('\n').slice(0, 4000)
                    : 'No roles found.'
            )
            .addFields({
                name: 'Total Roles',
                value: `${roles.size}`,
                inline: true
            })
            .setFooter({ text: 'ROADIES BOT' })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
