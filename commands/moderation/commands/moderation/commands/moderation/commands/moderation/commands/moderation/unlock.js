const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    ChannelType
} = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('unlock')
        .setDescription('Unlock the current text channel')
        .addStringOption(option =>
            option.setName('reason')
                .setDescription('Reason for unlocking the channel')
                .setRequired(false)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

    async execute(interaction) {
        if (!interaction.guild) {
            return interaction.reply({
                content: '❌ This command can only be used in a server.',
                ephemeral: true
            });
        }

        const channel = interaction.channel;
        const reason =
            interaction.options.getString('reason') || 'No reason provided';

        if (
            !channel ||
            ![
                ChannelType.GuildText,
                ChannelType.GuildAnnouncement
            ].includes(channel.type)
        ) {
            return interaction.reply({
                content: '❌ This command only works in text channels.',
                ephemeral: true
            });
        }

        try {
            const botMember = await interaction.guild.members.fetchMe();

            if (!botMember.permissions.has(PermissionFlagsBits.ManageChannels)) {
                return interaction.reply({
                    content: '❌ I need the Manage Channels permission.',
                    ephemeral: true
                });
            }

            await channel.permissionOverwrites.edit(
                interaction.guild.roles.everyone,
                {
                    SendMessages: null,
                    SendMessagesInThreads: null
                },
                { reason }
            );

            return interaction.reply({
                content: `🔓 **Channel unlocked!**\nReason: ${reason}`
            });

        } catch (error) {
            console.error('Unlock command error:', error);

            return interaction.reply({
                content: '❌ Could not unlock this channel. Check my permissions.',
                ephemeral: true
            });
        }
    }
};
