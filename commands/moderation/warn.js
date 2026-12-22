const {
  SlashCommandBuilder,
  PermissionFlagsBits
} = require("discord.js");

const {
  queries
} = require("../../database/database");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("warn")
    .setDescription("Warn a server member")
    .setDefaultMemberPermissions(
      PermissionFlagsBits.ManageMessages
    )
    .addUserOption(option =>
      option
        .setName("user")
        .setDescription("Member to warn")
        .setRequired(true)
    )
    .addStringOption(option =>
      option
        .setName("reason")
        .setDescription("Reason for warning")
        .setRequired(true)
        .setMaxLength(500)
    ),

  async execute(interaction) {
    if (!interaction.inGuild()) {
      return interaction.reply({
        content: "This command can only be used in a server.",
        ephemeral: true
      });
    }

    if (
      !interaction.memberPermissions.has(
        PermissionFlagsBits.ManageMessages
      )
    ) {
      return interaction.reply({
        content: "You don't have permission to use this command.",
        ephemeral: true
      });
    }

    const user = interaction.options.getUser("user");
    const reason = interaction.options.getString("reason");

    if (user.bot) {
      return interaction.reply({
        content: "You cannot warn a bot.",
        ephemeral: true
      });
    }

    if (user.id === interaction.user.id) {
      return interaction.reply({
        content: "You cannot warn yourself.",
        ephemeral: true
      });
    }

    try {
      queries.addWarning.run(
        interaction.guildId,
        user.id,
        interaction.user.id,
        reason
      );

      await interaction.reply({
        content:
          `⚠️ **Warning Recorded**\n` +
          `Member: ${user.tag}\n` +
          `Moderator: ${interaction.user.tag}\n` +
          `Reason: ${reason}`,
        allowedMentions: { parse: [] },
        ephemeral: true
      });

    } catch (error) {
      console.error("Warn command error:", error);

      if (!interaction.replied) {
        await interaction.reply({
          content: "Unable to save warning. Please try again.",
          ephemeral: true
        });
      }
    }
  }
};
