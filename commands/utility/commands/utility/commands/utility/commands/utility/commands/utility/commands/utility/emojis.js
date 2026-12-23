const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('emojis')
        .setDescription('Show all custom server emojis'),

    async execute(interaction) {
        const emojis = interaction.guild.emojis.cache;

        const animated = emojis.filter(emoji => emoji.animated);
        const staticEmojis = emojis.filter(emoji => !emoji.animated);

        const embed = new EmbedBuilder()
            .setColor('#5865F2')
            .setTitle('😀 Server Emojis')
            .setDescription(
                emojis.size
                    ? emojis.map(emoji => `${emoji} \`:${emoji.name}:\``).join('\n').slice(0, 4000)
                    : 'No custom emojis found.'
            )
            .addFields(
                { name: 'Total Emojis', value: `${emojis.size}`, inline: true },
                { name: 'Animated', value: `${animated.size}`, inline: true },
                { name: 'Static', value: `${staticEmojis.size}`, inline: true }
            )
            .setFooter({ text: 'ROADIES BOT' })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
