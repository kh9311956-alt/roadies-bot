const {
  SlashCommandBuilder,
  PermissionFlagsBits
} = require("discord.js");

const { canModerate } = require("../../utils/permissions");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("ban")
    .setDescription("Ban a member from the server")
    .setDefaultMemberPermissions(
      PermissionFlagsBits.BanMembers
    )
    .addUserOption(option =>
      option
        .setName("user")
        .setDescription("Member to ban")
        .setRequired(true)
    )
    .addStringOption(option =>
      option
        .setName("reason")
        .setDescription("Reason for ban")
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

      if (!target.bannable) {
        return interaction.editReply(
          "ROADIES cannot ban this member. Check role hierarchy."
        );
      }

      await interaction.guild.members.ban(user.id, {
        reason: `Moderator: ${interaction.user.tag} | Reason: ${reason}`,
        deleteMessageSeconds: 0
      });

      await interaction.editReply(
        `🔨 **Member banned successfully**\nMember: ${user.tag}\nReason: ${reason}`
      );

    } catch (error) {
      console.error("Ban command error:", error);

      await interaction.editReply(
        "Unable to ban this member. Check permissions and try again."
      );
    }
  }
};
