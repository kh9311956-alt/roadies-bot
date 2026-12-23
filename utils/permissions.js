const { PermissionFlagsBits } = require('discord.js');

function hasPermission(member, permission) {
    return member.permissions.has(permission);
}

function isBotOwner(userId) {
    const ownerIds = (process.env.BOT_OWNER_IDS || '')
        .split(',')
        .map(id => id.trim())
        .filter(Boolean);

    return ownerIds.includes(userId);
}

function canModerate(executor, target, botMember) {
    if (!executor || !target || !botMember) return false;

    // Nobody can moderate themselves.
    if (executor.id === target.id) return false;

    // Bots and server owner cannot be moderated.
    if (target.user.bot) return false;
    if (target.id === target.guild.ownerId) return false;

    // Executor must have a higher role than target,
    // unless executor is the server owner.
    if (
        executor.id !== target.guild.ownerId &&
        target.roles.highest.comparePositionTo(
            executor.roles.highest
        ) >= 0
    ) {
        return false;
    }

    // Bot must have a higher role than target.
    if (
        target.roles.highest.comparePositionTo(
            botMember.roles.highest
        ) >= 0
    ) {
        return false;
    }

    return true;
}

module.exports = {
    hasPermission,
    isBotOwner,
    canModerate,
    PermissionFlagsBits
};
