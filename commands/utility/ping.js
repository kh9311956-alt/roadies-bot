const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ping')
        .setDescription('Check ROADIES bot response time'),

    async execute(interaction) {
        const sent = await interaction.reply({
            content: 'Checking ROADIES...',
            fetchReply: true
        });

        const latency = sent.createdTimestamp - interaction.createdTimestamp;
        const apiLatency = Math.round(interaction.client.ws.ping);

        const embed = new EmbedBuilder()
            .setColor(0xD4AF37)
            .setTitle('🏓 ROADIES Pong!')
            .addFields(
                {
                    name: 'Bot Latency',
                    value: `${latency}ms`,
                    inline: true
                },
                {
                    name: 'API Latency',
                    value: `${apiLatency}ms`,
                    inline: true
                }
            )
            .setFooter({ text: 'ROADIES Community' })
            .setTimestamp();

        await interaction.editReply({
            content: null,
            embeds: [embed]
        });
    }
};
