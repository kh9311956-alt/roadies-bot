const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('boosters')
        .setDescription('Show server boosters'),

    async execute(interaction) {
        const guild = interaction.guild;

        const members = await guild.members.fetch();

        const boosters = members.filter(member => member.premiumSince);

        const embed = new EmbedBuilder()
            .setColor('#F47FFF')
            .setTitle('🚀 Server Boosters')
            .setDescription(
                boosters.size
                    ? boosters.map(member => `💎 ${member}`).join('\n').slice(0, 4000)
                    : 'No server boosters yet.'
            )
            .addFields({
                name: 'Total Boosters',
                value: `${boosters.size}`,
                inline: true
            })
            .setFooter({ text: 'ROADIES BOT' })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
