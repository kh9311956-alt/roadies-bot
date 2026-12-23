const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('firstmessage')
        .setDescription('Show the first message in a channel')
        .addChannelOption(option =>
            option.setName('channel')
                .setDescription('Select a text channel')
                .setRequired(false)
        ),

    async execute(interaction) {
        const channel = interaction.options.getChannel('channel') || interaction.channel;

        if (!channel.isTextBased() || !channel.messages) {
            return interaction.reply({
                content: '❌ This channel does not support messages.',
                ephemeral: true
            });
        }

        await interaction.deferReply();

        try {
            const messages = await channel.messages.fetch({ limit: 1, after: '0' });
            const firstMessage = messages.first();

            if (!firstMessage) {
                return interaction.editReply('❌ No messages found.');
            }

            const embed = new EmbedBuilder()
                .setColor('#5865F2')
                .setTitle('📩 First Message')
                .setDescription(firstMessage.content || '[No text content]')
                .addFields(
                    { name: 'Author', value: `${firstMessage.author}`, inline: true },
                    { name: 'Channel', value: `${channel}`, inline: true },
                    { name: 'Sent', value: `<t:${Math.floor(firstMessage.createdTimestamp / 1000)}:F>` }
                )
                .setFooter({ text: 'ROADIES BOT' })
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });

        } catch (error) {
            await interaction.editReply('❌ Unable to fetch the first message. Check bot permissions.');
        }
    }
};
