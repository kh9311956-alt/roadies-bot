const {
  PermissionFlagsBits
} = require("discord.js");

function hasPermission(member, permission) {
  if (!member) return false;

  return member.permissions.has(permission);
}

function isBotOwner(userId) {
  const ownerId = process.env.BOT_OWNER_ID;

  return Boolean(ownerId && userId === ownerId);
}

function canModerate(executor, target, botMember) {
  if (!executor || !target || !botMember) {
    return {
      allowed: false,
      reason: "Member information unavailable."
    };
  }

  if (target.id === executor.id) {
    return {
      allowed: false,
      reason: "You cannot target yourself."
    };
  }

  if (target.id === botMember.id) {
    return {
      allowed: false,
      reason: "You cannot target the bot."
    };
  }

  if (target.guild.ownerId === target.id) {
    return {
      allowed: false,
      reason: "The server owner cannot be targeted."
    };
  }

  if (
    executor.id !== target.guild.ownerId &&
    executor.roles.highest.comparePositionTo(
      target.roles.highest
    ) <= 0
  ) {
    return {
      allowed: false,
      reason: "Target has an equal or higher role."
    };
  }

  if (
    botMember.roles.highest.comparePositionTo(
      target.roles.highest
    ) <= 0
  ) {
    return {
      allowed: false,
      reason: "Bot role is not high enough."
    };
  }

  return {
    allowed: true,
    reason: null
  };
}

module.exports = {
  hasPermission,
  isBotOwner,
  canModerate,
  PermissionFlagsBits
};
