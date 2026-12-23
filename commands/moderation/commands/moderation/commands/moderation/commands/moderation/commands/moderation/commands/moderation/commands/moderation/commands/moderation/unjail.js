const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require('discord.js');

const { db } = require('../../database/database');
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
        if (!interaction.guild) {
            return interaction.reply({
                content: '❌ Server only command.',
                ephemeral: true
            });
        }

        if (!interaction.memberPermissions.has(
            PermissionFlagsBits.ManageRoles
        )) {
            return interaction.reply({
                content: '❌ You need Manage Roles permission.',
                ephemeral: true
            });
        }

        const user = interaction.options.getUser('user');
        const reason =
            interaction.options.getString('reason') || 'No reason provided';

        try {
            // Get jail role from database
            const settings = db.prepare(
                'SELECT jail_role_id FROM jail_settings WHERE guild_id = ?'
            ).get(interaction.guild.id);

            if (!settings) {
                return interaction.reply({
                    content: '❌ Jail role is not configured. Use /setjailrole first.',
                    ephemeral: true
                });
            }

            const jailRole = await interaction.guild.roles.fetch(
                settings.jail_role_id
            );

            if (!jailRole || jailRole.managed || jailRole.id === interaction.guild.id) {
                return interaction.reply({
                    content: '❌ The configured jail role is invalid.',
                    ephemeral: true
                });
            }

            const target = await interaction.guild.members.fetch(user.id);
            const executor = await interaction.guild.members.fetch(
                interaction.user.id
            );
            const botMember = await interaction.guild.members.fetchMe();

            if (!canModerate(executor, target, botMember)) {
                return interaction.reply({
                    content: '❌ You cannot moderate this member.',
                    ephemeral: true
                });
            }

            if (
                executor.id !== interaction.guild.ownerId &&
                jailRole.position >= executor.roles.highest.position
            ) {
                return interaction.reply({
                    content: '❌ Your highest role must be above the jail role.',
                    ephemeral: true
                });
            }

            if (!botMember.permissions.has(
                PermissionFlagsBits.ManageRoles
            )) {
                return interaction.reply({
                    content: '❌ I need Manage Roles permission.',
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
                content: '❌ Could not release this member. Check bot permissions and role hierarchy.',
                ephemeral: true
            });
        }
    }
};
