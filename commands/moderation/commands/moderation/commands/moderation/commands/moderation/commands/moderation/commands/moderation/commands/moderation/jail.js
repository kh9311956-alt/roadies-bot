const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require('discord.js');

const { canModerate } = require('../../utils/permissions');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('jail')
        .setDescription('Assign the jail role to a member')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('Member to jail')
                .setRequired(true)
        )
        .addStringOption(option =>
            option.setName('reason')
                .setDescription('Reason for jailing')
                .setRequired(false)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),

    async execute(interaction) {
        const user = interaction.options.getUser('user');
        const reason = interaction.options.getString('reason') || 'No reason provided';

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

            if (target.roles.cache.has(jailRole.id)) {
                return interaction.reply({
                    content: 'ℹ️ This member is already jailed.',
                    ephemeral: true
                });
            }

            await target.roles.add(jailRole, reason);

            return interaction.reply({
                content: `🔒 **${user.tag}** has been jailed.\nReason: ${reason}`
            });

        } catch (error) {
            console.error('Jail command error:', error);

            return interaction.reply({
                content: '❌ Could not jail this member. Check role hierarchy and permissions.',
                ephemeral: true
            });
        }
    }
};
