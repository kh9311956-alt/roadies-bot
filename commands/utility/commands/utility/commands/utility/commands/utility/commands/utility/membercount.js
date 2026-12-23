const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('membercount')
        .setDescription('Show server member statistics'),

    async execute(interaction) {
        const guild = interaction.guild;

        const members = await guild.members.fetch();

        const total = members.size;
        const humans = members.filter(member => !member.user.bot).size;
        const bots = members.filter(member => member.user.bot).size;

        const embed = new EmbedBuilder()
            .setColor('#5865F2')
            .setTitle('👥 Server Member Statistics')
            .setThumbnail(guild.iconURL({ size: 1024 }))
            .addFields(
                { name: 'Total Members', value: `${total}`, inline: true },
                { name: 'Humans', value: `${humans}`, inline: true },
                { name: 'Bots', value: `${bots}`, inline: true }
            )
            .setFooter({ text: 'ROADIES BOT' })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
