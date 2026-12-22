
require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  Events
} = require("discord.js");

const token = process.env.DISCORD_TOKEN;
const clientId = process.env.CLIENT_ID;
const guildId = process.env.GUILD_ID;

if (!token || !clientId) {
  console.error("Missing DISCORD_TOKEN or CLIENT_ID.");
  process.exit(1);
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildModeration
  ]
});

const commands = [
  new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Check ROADIES bot latency"),

  new SlashCommandBuilder()
    .setName("help")
    .setDescription("Show ROADIES bot features")
].map(command => command.toJSON());

async function registerCommands() {
  const rest = new REST({ version: "10" }).setToken(token);

  const route = guildId
    ? Routes.applicationGuildCommands(clientId, guildId)
    : Routes.applicationCommands(clientId);

  await rest.put(route, { body: commands });
  console.log("ROADIES slash commands registered.");
}

client.once(Events.ClientReady, async (readyClient) => {
  console.log("--------------------------------");
  console.log(`ROADIES ONLINE: ${readyClient.user.tag}`);
  console.log(`Connected to ${readyClient.guilds.cache.size} servers`);
  console.log("--------------------------------");

  readyClient.user.setPresence({
    activities: [{ name: "ROADIES | /help" }],
    status: "online"
  });
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  try {
    if (interaction.commandName === "ping") {
      await interaction.reply({
        content: `Pong! ROADIES latency: ${client.ws.ping}ms`,
        ephemeral: true
      });
    }

    if (interaction.commandName === "help") {
      await interaction.reply({
        content:
          "**ROADIES — All-in-One Discord Bot**\n\n" +
          "🛡️ Antinuke\n" +
          "🔨 Moderation\n" +
          "👋 Welcome & Auto Role\n" +
          "🎵 Music\n" +
          "💤 AFK & Level System\n" +
          "🎫 Tickets\n" +
          "🎉 Giveaways\n" +
          "🔊 VC Notifications\n" +
          "📋 Server Logs\n\n" +
          "More features are being developed!",
        ephemeral: true
      });
    }
  } catch (error) {
    console.error("Command error:", error.message);

    if (!interaction.replied && !interaction.deferred) {
      await interaction.reply({
        content: "Something went wrong. Please try again.",
        ephemeral: true
      }).catch(() => {});
    }
  }
});

client.on(Events.Error, (error) => {
  console.error("Discord client error:", error.message);
});

process.on("unhandledRejection", (error) => {
  console.error("Unhandled rejection:", error);
});

async function startBot() {
  try {
    await registerCommands();
    await client.login(token);
  } catch (error) {
    console.error("ROADIES startup failed:", error.message);
    process.exitCode = 1;
  }
}

process.on("SIGINT", () => {
  client.destroy();
  process.exit(0);
});

process.on("SIGTERM", () => {
  client.destroy();
  process.exit(0);
});

startBot();
