const { SlashCommandBuilder, EmbedBuilder, ChannelType } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('channelinfo')
        .setDescription('Display channel information')
        .addChannelOption(option =>
            option.setName('channel')
                .setDescription('Select a channel')
                .setRequired(false)
        ),

    async execute(interaction) {
        const channel = interaction.options.getChannel('channel') || interaction.channel;

        const embed = new EmbedBuilder()
            .setColor('#5865F2')
            .setTitle('📢 Channel Information')
            .addFields(
                { name: 'Name', value: channel.name || 'Unknown', inline: true },
                { name: 'Channel ID', value: channel.id, inline: true },
                { name: 'Type', value: ChannelType[channel.type] || 'Unknown', inline: true },
                { name: 'Created', value: `<t:${Math.floor(channel.createdTimestamp / 1000)}:R>`, inline: true },
                { name: 'NSFW', value: channel.nsfw ? 'Yes' : 'No', inline: true }
            )
            .setFooter({ text: 'ROADIES BOT' })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
