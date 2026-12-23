const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require('discord.js');

const { canModerate } = require('../../utils/permissions');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('unjail')
        .setDescription('Remove the jail role from a member')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('Member to release')
                .setRequired(true)
        )
        .addStringOption(option =>
            option.setName('reason')
                .setDescription('Reason for releasing')
                .setRequired(false)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),

    async execute(interaction) {
        const user = interaction.options.getUser('user');
        const reason =
            interaction.options.getString('reason') || 'No reason provided';

        try {
            const jailRoleId = process.env.JAIL_ROLE_ID;

            if (!jailRoleId) {
                return interaction.reply({
                    content: '❌ Jail role is not configured.',
                    ephemeral: true
                });
            }

            const jailRole = await interaction.guild.roles.fetch(jailRoleId);

            if (!jailRole) {
                return interaction.reply({
                    content: '❌ Jail role was not found.',
                    ephemeral: true
                });
            }

            const target = await interaction.guild.members.fetch(user.id);
            const executor = await interaction.guild.members.fetch(interaction.user.id);
            const botMember = await interaction.guild.members.fetchMe();

            if (!canModerate(executor, target, botMember)) {
                return interaction.reply({
                    content: '❌ You cannot moderate this member.',
                    ephemeral: true
                });
            }

            if (!botMember.permissions.has(PermissionFlagsBits.ManageRoles)) {
                return interaction.reply({
                    content: '❌ I need the Manage Roles permission.',
                    ephemeral: true
                });
            }

            if (jailRole.position >= botMember.roles.highest.position) {
                return interaction.reply({
                    content: '❌ My highest role must be above the jail role.',
                    ephemeral: true
                });
            }

            if (!target.roles.cache.has(jailRole.id)) {
                return interaction.reply({
                    content: 'ℹ️ This member is not jailed.',
                    ephemeral: true
                });
            }

            await target.roles.remove(jailRole, reason);

            return interaction.reply({
                content: `🔓 **${user.tag}** has been released from jail.\nReason: ${reason}`
            });

        } catch (error) {
            console.error('Unjail command error:', error);

            return interaction.reply({
                content: '❌ Could not release this member. Check role hierarchy and permissions.',
                ephemeral: true
            });
        }
    }
};
