const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('emojiinfo')
        .setDescription('Get information about a custom emoji')
        .addStringOption(option =>
            option.setName('emoji')
                .setDescription('Paste a custom Discord emoji')
                .setRequired(true)
        ),

    async execute(interaction) {
        const input = interaction.options.getString('emoji');
        const match = input.match(/<(a?):(\w+):(\d+)>/);

        if (!match) {
            return interaction.reply({
                content: '❌ Please provide a valid custom emoji.',
                ephemeral: true
            });
        }

        const animated = match[1] === 'a';
        const name = match[2];
        const id = match[3];
        const extension = animated ? 'gif' : 'png';
        const url = `https://cdn.discordapp.com/emojis/${id}.${extension}`;

        const embed = new EmbedBuilder()
            .setColor('#5865F2')
            .setTitle('😀 Emoji Information')
            .setThumbnail(url)
            .addFields(
                { name: 'Name', value: name, inline: true },
                { name: 'Emoji ID', value: id, inline: true },
                { name: 'Animated', value: animated ? 'Yes' : 'No', inline: true },
                { name: 'Image', value: `[View Emoji](${url})` }
            )
            .setFooter({ text: 'ROADIES BOT' })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
