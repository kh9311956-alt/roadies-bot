const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require('discord.js');

const { canModerate } = require('../../utils/permissions');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('untimeout')
        .setDescription('Remove a member timeout')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('Member to remove timeout from')
                .setRequired(true)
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
                    content: '❌ You cannot moderate this member.',
                    ephemeral: true
                });
            }

            if (!botMember.permissions.has(PermissionFlagsBits.ModerateMembers)) {
                return interaction.reply({
                    content: '❌ I need Moderate Members permission.',
                    ephemeral: true
                });
            }

            if (!target.isCommunicationDisabled()) {
                return interaction.reply({
                    content: 'ℹ️ This member is not currently timed out.',
                    ephemeral: true
                });
            }

            if (!target.moderatable) {
                return interaction.reply({
                    content: '❌ I cannot remove this timeout. Check role hierarchy.',
                    ephemeral: true
                });
            }

            await target.timeout(null, 'Timeout removed by moderator');

            return interaction.reply({
                content: `✅ Timeout removed for **${user.tag}**.`
            });

        } catch (error) {
            console.error('Untimeout command error:', error);

            return interaction.reply({
                content: '❌ Could not remove timeout. Check permissions.',
                ephemeral: true
            });
        }
    }
};
