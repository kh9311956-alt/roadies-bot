const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require('discord.js');

const { db } = require('../../database/database');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setjailrole')
        .setDescription('Configure the server jail role')
        .addRoleOption(option =>
            option.setName('role')
                .setDescription('Select the jail role')
                .setRequired(true)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        const role = interaction.options.getRole('role');

        try {
            const botMember = await interaction.guild.members.fetchMe();

            if (!botMember.permissions.has(PermissionFlagsBits.ManageRoles)) {
                return interaction.reply({
                    content: '❌ I need Manage Roles permission.',
                    ephemeral: true
                });
            }

            if (role.position >= botMember.roles.highest.position) {
                return interaction.reply({
                    content: '❌ My highest role must be above the selected jail role.',
                    ephemeral: true
                });
            }

            db.prepare(`
                INSERT INTO guild_settings (guild_id)
                VALUES (?)
                ON CONFLICT(guild_id) DO NOTHING
            `).run(interaction.guild.id);

            db.prepare(`
                INSERT INTO jail_settings (guild_id, jail_role_id)
                VALUES (?, ?)
                ON CONFLICT(guild_id)
                DO UPDATE SET jail_role_id = excluded.jail_role_id
            `).run(interaction.guild.id, role.id);

            return interaction.reply({
                content: `✅ Jail role configured: ${role}`,
                ephemeral: true
            });

        } catch (error) {
            console.error('Set jail role error:', error);

            return interaction.reply({
                content: '❌ Could not configure the jail role.',
                ephemeral: true
            });
        }
    }
};
