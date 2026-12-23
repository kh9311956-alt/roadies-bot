const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require('discord.js');

const { canModerate } = require('../../utils/permissions');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ban')
        .setDescription('Ban a member from the server')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('Member to ban')
                .setRequired(true)
        )
        .addStringOption(option =>
            option.setName('reason')
                .setDescription('Reason for banning')
                .setRequired(false)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

    async execute(interaction) {
        if (!interaction.guild) {
            return interaction.reply({
                content: '❌ This command only works in a server.',
                ephemeral: true
            });
        }

        const user = interaction.options.getUser('user');
        const reason =
            interaction.options.getString('reason') || 'No reason provided';

        try {
            const executor = await interaction.guild.members.fetch(
                interaction.user.id
            );

            const target = await interaction.guild.members.fetch(user.id);
            const botMember = await interaction.guild.members.fetchMe();

            if (!executor.permissions.has(PermissionFlagsBits.BanMembers)) {
                return interaction.reply({
                    content: '❌ You need Ban Members permission.',
                    ephemeral: true
                });
            }

            if (!canModerate(executor, target, botMember)) {
                return interaction.reply({
                    content: '❌ You cannot ban this member.',
                    ephemeral: true
                });
            }

            if (!botMember.permissions.has(PermissionFlagsBits.BanMembers)) {
                return interaction.reply({
                    content: '❌ I need Ban Members permission.',
                    ephemeral: true
                });
            }

            if (!target.bannable) {
                return interaction.reply({
                    content: '❌ I cannot ban this member. Check role hierarchy.',
                    ephemeral: true
                });
            }

            await interaction.guild.members.ban(user.id, {
                reason: reason
            });

            return interaction.reply({
                content: `🔨 **${user.tag}** has been banned.\nReason: ${reason}`
            });

        } catch (error) {
            console.error('Ban command error:', error);

            return interaction.reply({
                content: '❌ Could not ban this member.',
                ephemeral: true
            });
        }
    }
};
