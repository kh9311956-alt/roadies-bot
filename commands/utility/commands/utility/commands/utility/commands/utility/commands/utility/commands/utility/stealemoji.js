const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('stealemoji')
        .setDescription('Get an emoji image')
        .addStringOption(option =>
            option.setName('emoji')
                .setDescription('Paste a custom Discord emoji')
                .setRequired(true)
        ),

    async execute(interaction) {
        const emojiInput = interaction.options.getString('emoji');
        const match = emojiInput.match(/<(a?):\w+:(\d+)>/);

        if (!match) {
            return interaction.reply({
                content: '❌ Please provide a valid custom Discord emoji.',
                ephemeral: true
            });
        }

        const animated = match[1] === 'a';
        const emojiId = match[2];
        const extension = animated ? 'gif' : 'png';
        const emojiUrl = `https://cdn.discordapp.com/emojis/${emojiId}.${extension}`;

        const embed = new EmbedBuilder()
            .setColor('#5865F2')
            .setTitle('😀 Emoji Information')
            .setImage(emojiUrl)
            .setDescription(`[Download Emoji](${emojiUrl})`)
            .setFooter({ text: 'ROADIES BOT' });

        await interaction.reply({ embeds: [embed] });
    }
};
