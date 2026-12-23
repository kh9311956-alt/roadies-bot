const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('inviteinfo')
        .setDescription('Get information about a server invite')
        .addStringOption(option =>
            option.setName('code')
                .setDescription('Enter the invite code')
                .setRequired(true)
        ),

    async execute(interaction) {
        const code = interaction.options.getString('code')
            .replace(/https?:\/\/(www\.)?discord\.gg\//, '')
            .replace(/https?:\/\/(www\.)?discord\.com\/invite\//, '');

        try {
            const invite = await interaction.client.fetchInvite(code);

            const embed = new EmbedBuilder()
                .setColor('#5865F2')
                .setTitle('🔗 Invite Information')
                .setThumbnail(invite.guild?.iconURL({ size: 1024 }) || null)
                .addFields(
                    { name: 'Server', value: invite.guild?.name || 'Unknown', inline: true },
                    { name: 'Invite Code', value: invite.code, inline: true },
                    { name: 'Channel', value: invite.channel?.name || 'Unknown', inline: true },
                    { name: 'Members', value: `${invite.memberCount ?? 'Unknown'}`, inline: true },
                    { name: 'Online Members', value: `${invite.presenceCount ?? 'Unknown'}`, inline: true },
                    { name: 'Invite URL', value: `https://discord.gg/${invite.code}` }
                )
                .setFooter({ text: 'ROADIES BOT' })
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });

        } catch (error) {
            await interaction.reply({
                content: '❌ Invalid or expired Discord invite.',
                ephemeral: true
            });
        }
    }
};
