const {
  SlashCommandBuilder,
  PermissionFlagsBits
} = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("unban")
    .setDescription("Unban a user from the server")
    .setDefaultMemberPermissions(
      PermissionFlagsBits.BanMembers
    )
    .addStringOption(option =>
      option
        .setName("userid")
        .setDescription("Discord user ID")
        .setRequired(true)
    )
    .addStringOption(option =>
      option
        .setName("reason")
        .setDescription("Reason for unban")
        .setMaxLength(500)
    ),

  async execute(interaction) {
    if (!interaction.inGuild()) {
      return interaction.reply({
        content: "This command only works in servers.",
        ephemeral: true
      });
    }

    if (!interaction.memberPermissions.has(
      PermissionFlagsBits.BanMembers
    )) {
      return interaction.reply({
        content: "You need Ban Members permission.",
        ephemeral: true
      });
    }

    const userId = interaction.options.getString("userid");
    const reason = interaction.options.getString("reason") || "No reason provided";

    if (!/^\d{17,20}$/.test(userId)) {
      return interaction.reply({
        content: "Please provide a valid Discord user ID.",
        ephemeral: true
      });
    }

    await interaction.deferReply({ ephemeral: true });

    try {
      const ban = await interaction.guild.bans.fetch(userId)
        .catch(() => null);

      if (!ban) {
        return interaction.editReply(
          "This user is not banned or could not be found."
        );
      }

      await interaction.guild.members.unban(
        userId,
        `Moderator: ${interaction.user.tag} | Reason: ${reason}`
      );

      await interaction.editReply(
        `✅ **User unbanned successfully**\nUser: ${ban.user.tag}\nReason: ${reason}`
      );

    } catch (error) {
      console.error("Unban command error:", error);

      await interaction.editReply(
        "Unable to unban this user. Check bot permissions."
      );
    }
  }
};
