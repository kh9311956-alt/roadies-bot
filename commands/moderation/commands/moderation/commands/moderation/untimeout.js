const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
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
                content: '❌ This command can only be used in a server.',
                ephemeral: true
            });
        }

        const user = interaction.options.getUser('user');
        const reason = 'Timeout removed by moderator';

        try {
            const target = await interaction.guild.members.fetch(user.id);
            const executor = await interaction.guild.members.fetch(interaction.user.id);
            const botMember = await interaction.guild.members.fetchMe();

            if (!canModerate(executor, target, botMember)) {
                return interaction.reply({
                    content: '❌ You cannot moderate this member.',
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
                    content: '❌ I cannot remove this member’s timeout. Check my role position and permissions.',
                    ephemeral: true
                });
            }

            await target.timeout(null, reason);

            return interaction.reply({
                content: `✅ Timeout removed for **${user.tag}**.`,
                ephemeral: true
            });
        } catch (error) {
            console.error('Untimeout command error:', error);

            return interaction.reply({
                content: '❌ Could not remove the timeout. Check my permissions.',
                ephemeral: true
            });
        }
    }
};
