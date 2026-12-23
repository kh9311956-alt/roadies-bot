const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('joinposition')
        .setDescription('Check a member join position')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('Select a member')
                .setRequired(false)
        ),

    async execute(interaction) {
        const user = interaction.options.getUser('user') || interaction.user;

        await interaction.deferReply();

        try {
            const members = await interaction.guild.members.fetch();

            const sortedMembers = [...members.values()]
                .filter(member => member.joinedTimestamp)
                .sort((a, b) => a.joinedTimestamp - b.joinedTimestamp);

            const position = sortedMembers.findIndex(
                member => member.id === user.id
            ) + 1;

            if (!position) {
                return interaction.editReply('❌ Member not found.');
            }

            const embed = new EmbedBuilder()
                .setColor('#5865F2')
                .setTitle('📌 Member Join Position')
                .setThumbnail(user.displayAvatarURL({ size: 1024 }))
                .addFields(
                    { name: 'Member', value: `${user}`, inline: true },
                    { name: 'Join Position', value: `#${position}`, inline: true },
                    { name: 'Total Members', value: `${sortedMembers.length}`, inline: true }
                )
                .setFooter({ text: 'ROADIES BOT' })
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });

        } catch (error) {
            await interaction.editReply('❌ Could not fetch member information. Check bot permissions.');
        }
    }
};
