const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    ChannelType
} = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('slowmode')
        .setDescription('Set slowmode for the current channel')
        .addIntegerOption(option =>
            option.setName('seconds')
                .setDescription('Slowmode duration (0–21600 seconds)')
                .setMinValue(0)
                .setMaxValue(21600)
                .setRequired(true)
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
        const seconds = interaction.options.getInteger('seconds');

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

            await channel.setRateLimitPerUser(
                seconds,
                `Slowmode changed by ${interaction.user.tag}`
            );

            return interaction.reply({
                content: seconds === 0
                    ? '✅ Slowmode has been disabled.'
                    : `⏱️ Slowmode set to **${seconds} seconds**.`
            });

        } catch (error) {
            console.error('Slowmode command error:', error);

            return interaction.reply({
                content: '❌ Could not update slowmode. Check my permissions.',
                ephemeral: true
            });
        }
    }
};
