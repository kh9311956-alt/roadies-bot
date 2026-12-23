const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require('discord.js');

const { canModerate } = require('../../utils/permissions');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('kick')
        .setDescription('Kick a member from the server')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('Member to kick')
                .setRequired(true)
        )
        .addStringOption(option =>
            option.setName('reason')
                .setDescription('Reason for kicking')
                .setRequired(false)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),

    async execute(interaction) {
        const user = interaction.options.getUser('user');
        const reason = interaction.options.getString('reason') || 'No reason provided';

        try {
            const target = await interaction.guild.members.fetch(user.id);
            const executor = await interaction.guild.members.fetch(interaction.user.id);
            const botMember = await interaction.guild.members.fetchMe();

            if (!canModerate(executor, target, botMember)) {
                return interaction.reply({
                    content: '❌ You cannot kick this member.',
                    ephemeral: true
                });
            }

            if (!executor.permissions.has(PermissionFlagsBits.KickMembers)) {
                return interaction.reply({
                    content: '❌ You need Kick Members permission.',
                    ephemeral: true
                });
            }

            if (!botMember.permissions.has(PermissionFlagsBits.KickMembers)) {
                return interaction.reply({
                    content: '❌ I need Kick Members permission.',
                    ephemeral: true
                });
            }

            if (!target.kickable) {
                return interaction.reply({
                    content: '❌ I cannot kick this member. Check role hierarchy.',
                    ephemeral: true
                });
            }

            await target.kick(reason);

            return interaction.reply({
                content: `✅ **${user.tag}** has been kicked.\nReason: ${reason}`
            });

        } catch (error) {
            console.error('Kick command error:', error);

            return interaction.reply({
                content: '❌ Could not kick this member.',
                ephemeral: true
            });
        }
    }
};
