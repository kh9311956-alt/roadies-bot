const {
  SlashCommandBuilder,
  PermissionFlagsBits
} = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("clear")
    .setDescription("Delete recent messages from this channel")
    .setDefaultMemberPermissions(
      PermissionFlagsBits.ManageMessages
    )
    .addIntegerOption(option =>
      option
        .setName("amount")
        .setDescription("Number of messages to delete (1-100)")
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(100)
    ),

  async execute(interaction) {
    if (!interaction.inGuild()) {
      return interaction.reply({
        content: "This command only works in servers.",
        ephemeral: true
      });
    }

    if (
      !interaction.memberPermissions.has(
        PermissionFlagsBits.ManageMessages
      )
    ) {
      return interaction.reply({
        content: "You need Manage Messages permission.",
        ephemeral: true
      });
    }

    const amount = interaction.options.getInteger("amount");
    const channel = interaction.channel;

    if (!channel || !channel.isTextBased() || !channel.bulkDelete) {
      return interaction.reply({
        content: "This channel does not support bulk deletion.",
        ephemeral: true
      });
    }

    const botMember = interaction.guild.members.me;

    if (
      !botMember ||
      !channel.permissionsFor(botMember).has(
        PermissionFlagsBits.ManageMessages
      )
    ) {
      return interaction.reply({
        content: "ROADIES needs Manage Messages permission.",
        ephemeral: true
      });
    }

    await interaction.deferReply({ ephemeral: true });

    try {
      const deleted = await channel.bulkDelete(amount, true);

      await interaction.editReply({
        content: `🧹 ROADIES deleted ${deleted.size} recent messages.`
      });

    } catch (error) {
      console.error("Clear command error:", error);

      await interaction.editReply({
        content: "Unable to clear messages. Check bot permissions."
      });
    }
  }
};
