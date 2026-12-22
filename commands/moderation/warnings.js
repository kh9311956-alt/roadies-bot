const {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder
} = require("discord.js");

const {
  queries
} = require("../../database/database");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("warnings")
    .setDescription("View a member's warning history")
    .setDefaultMemberPermissions(
      PermissionFlagsBits.ModerateMembers
    )
    .addUserOption(option =>
      option
        .setName("user")
        .setDescription("Member whose warnings you want to view")
        .setRequired(true)
    ),

  async execute(interaction) {
    if (!interaction.inGuild()) {
      return interaction.reply({
        content: "Use this command inside a server.",
        ephemeral: true
      });
    }

    if (
      !interaction.memberPermissions.has(
        PermissionFlagsBits.ModerateMembers
      )
    ) {
      return interaction.reply({
        content: "You don't have permission.",
        ephemeral: true
      });
    }

    const user = interaction.options.getUser("user");

    try {
      const warnings = queries.getWarnings.all(
        interaction.guildId,
        user.id
      );

      if (warnings.length === 0) {
        return interaction.reply({
          content: `No warnings found for ${user.tag}.`,
          ephemeral: true
        });
      }

      const embed = new EmbedBuilder()
        .setColor(0x9b59b6)
        .setTitle(`ROADIES | Warning History`)
        .setDescription(`Member: ${user.tag}`)
        .setThumbnail(user.displayAvatarURL())
        .setFooter({
          text: `Total warnings: ${warnings.length}`
        })
        .setTimestamp();

      for (const warning of warnings.slice(0, 10)) {
        embed.addFields({
          name: `Warning #${warning.id}`,
          value:
            `Reason: ${warning.reason}\n` +
            `Moderator: <@${warning.moderator_id}>\n` +
            `Date: ${warning.created_at}`
        });
      }

      await interaction.reply({
        embeds: [embed],
        ephemeral: true,
        allowedMentions: { parse: [] }
      });

    } catch (error) {
      console.error("Warnings command error:", error);

      if (!interaction.replied) {
        await interaction.reply({
          content: "Could not retrieve warning history.",
          ephemeral: true
        });
      }
    }
  }
};
