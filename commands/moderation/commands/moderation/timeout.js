
const {
  SlashCommandBuilder,
  PermissionFlagsBits
} = require("discord.js");

const { canModerate } = require("../../utils/permissions");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("timeout")
    .setDescription("Temporarily timeout a member")
    .setDefaultMemberPermissions(
      PermissionFlagsBits.ModerateMembers
    )
    .addUserOption(option =>
      option
        .setName("user")
        .setDescription("Member to timeout")
        .setRequired(true)
    )
    .addIntegerOption(option =>
      option
        .setName("minutes")
        .setDescription("Timeout duration in minutes (1-40320)")
        .setMinValue(1)
        .setMaxValue(40320)
        .setRequired(true)
    )
    .addStringOption(option =>
      option
        .setName("reason")
        .setDescription("Reason for timeout")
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
      PermissionFlagsBits.ModerateMembers
    )) {
      return interaction.reply({
        content: "You need Moderate Members permission.",
        ephemeral: true
      });
    }

    const user = interaction.options.getUser("user");
    const minutes = interaction.options.getInteger("minutes");
    const reason = interaction.options.getString("reason") || "No reason provided";

    await interaction.deferReply({ ephemeral: true });

    try {
      const target = await interaction.guild.members.fetch(user.id);
      const botMember = interaction.guild.members.me;

      const check = canModerate(
        interaction.member,
        target,
        botMember
      );

      if (!check.allowed) {
        return interaction.editReply(check.reason);
      }

      if (!target.moderatable) {
        return interaction.editReply(
          "ROADIES cannot timeout this member. Check role hierarchy."
        );
      }

      await target.timeout(
        minutes * 60 * 1000,
        `Moderator: ${interaction.user.tag} | Reason: ${reason}`
      );

      await interaction.editReply(
        `⏳ **Timeout applied successfully**\nMember: ${user.tag}\nDuration: ${minutes} minutes\nReason: ${reason}`
      );

    } catch (error) {
      console.error("Timeout command error:", error);

      await interaction.editReply(
        "Unable to timeout this member. Check bot permissions."
      );
    }
  }
};
