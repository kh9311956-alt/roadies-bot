const {
  SlashCommandBuilder,
  PermissionFlagsBits
} = require("discord.js");

const { canModerate } = require("../../utils/permissions");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("kick")
    .setDescription("Kick a member from the server")
    .setDefaultMemberPermissions(
      PermissionFlagsBits.KickMembers
    )
    .addUserOption(option =>
      option
        .setName("user")
        .setDescription("Member to kick")
        .setRequired(true)
    )
    .addStringOption(option =>
      option
        .setName("reason")
        .setDescription("Reason for kick")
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
      PermissionFlagsBits.KickMembers
    )) {
      return interaction.reply({
        content: "You need Kick Members permission.",
        ephemeral: true
      });
    }

    const user = interaction.options.getUser("user");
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

      if (!target.kickable) {
        return interaction.editReply(
          "ROADIES cannot kick this member. Check role hierarchy."
        );
      }

      await target.kick(
        `Moderator: ${interaction.user.tag} | Reason: ${reason}`
      );

      await interaction.editReply(
        `👢 **Member kicked successfully**\nMember: ${user.tag}\nReason: ${reason}`
      );

    } catch (error) {
      console.error("Kick command error:", error);

      await interaction.editReply(
        "Unable to kick this member. Check permissions and try again."
      );
    }
  }
};
