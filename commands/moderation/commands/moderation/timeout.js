const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require('discord.js');

const { canModerate } = require('../../utils/permissions');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('timeout')
        .setDescription('Timeout a server member')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('Member to timeout')
                .setRequired(true)
        )
        .addIntegerOption(option =>
            option.setName('minutes')
                .setDescription('Timeout duration in minutes')
                .setMinValue(1)
                .setMaxValue(40320)
                .setRequired(true)
        )
        .addStringOption(option =>
            option.setName('reason')
                .setDescription('Reason for timeout')
                .setRequired(false)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

    async execute(interaction) {
        if (!interaction.guild) {
            return interaction.reply({
                content: '❌ Server only command.',
                ephemeral: true
            });
        }

        const user = interaction.options.getUser('user');
        const minutes = interaction.options.getInteger('minutes');
        const reason =
            interaction.options.getString('reason') || 'No reason provided';

        try {
            const executor = await interaction.guild.members.fetch(
                interaction.user.id
            );
            const target = await interaction.guild.members.fetch(user.id);
            const botMember = await interaction.guild.members.fetchMe();

            if (!executor.permissions.has(PermissionFlagsBits.ModerateMembers)) {
                return interaction.reply({
                    content: '❌ You need Moderate Members permission.',
                    ephemeral: true
                });
            }

            if (!canModerate(executor, target, botMember)) {
                return interaction.reply({
                    content: '❌ You cannot timeout this member.',
                    ephemeral: true
                });
            }

            if (!botMember.permissions.has(PermissionFlagsBits.ModerateMembers)) {
                return interaction.reply({
                    content: '❌ I need Moderate Members permission.',
                    ephemeral: true
                });
            }

            if (!target.moderatable) {
                return interaction.reply({
                    content: '❌ I cannot timeout this member. Check role hierarchy.',
                    ephemeral: true
                });
            }

            await target.timeout(minutes * 60 * 1000, reason);

            return interaction.reply({
                content: `⏱️ **${user.tag}** has been timed out for **${minutes} minutes**.\nReason: ${reason}`
            });

        } catch (error) {
            console.error('Timeout command error:', error);

            return interaction.reply({
                content: '❌ Could not timeout this member.',
                ephemeral: true
            });
        }
    }
};
