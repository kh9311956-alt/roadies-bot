require('dotenv').config();

const {
    Client,
    Collection,
    GatewayIntentBits,
    REST,
    Routes,
    Events,
    ActivityType
} = require('discord.js');

const { loadCommands } = require('./handlers/commandHandler');

const token = process.env.DISCORD_TOKEN;
const clientId = process.env.CLIENT_ID;
const guildId = process.env.GUILD_ID;

if (!token || !clientId) {
    throw new Error('DISCORD_TOKEN or CLIENT_ID is missing.');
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

client.commands = new Collection();

loadCommands(client);

async function registerCommands() {
    const commands = client.commands.map(command =>
        command.data.toJSON()
    );

    const rest = new REST({ version: '10' }).setToken(token);

    if (guildId) {
        await rest.put(
            Routes.applicationGuildCommands(clientId, guildId),
            { body: commands }
        );

        console.log(`Registered ${commands.length} guild commands.`);
    } else {
        await rest.put(
            Routes.applicationCommands(clientId),
            { body: commands }
        );

        console.log(`Registered ${commands.length} global commands.`);
    }
}

client.once(Events.ClientReady, async readyClient => {
    console.log(`ROADIES online as ${readyClient.user.tag}`);

    readyClient.user.setPresence({
        activities: [{
            name: 'ROADIES Community',
            type: ActivityType.Watching
        }],
        status: 'online'
    });
});

client.on(Events.InteractionCreate, async interaction => {
    if (!interaction.isChatInputCommand()) return;

    const command = client.commands.get(interaction.commandName);

    if (!command) {
        return interaction.reply({
            content: '❌ Command not found.',
            ephemeral: true
        });
    }

    try {
        await command.execute(interaction);
    } catch (error) {
        console.error(`Command error: ${interaction.commandName}`, error);

        const response = {
            content: '❌ Something went wrong while running this command.',
            ephemeral: true
        };

        if (interaction.replied || interaction.deferred) {
            await interaction.followUp(response).catch(() => {});
        } else {
            await interaction.reply(response).catch(() => {});
        }
    }
});

client.on('error', error => {
    console.error('Discord client error:', error);
});

process.on('unhandledRejection', error => {
    console.error('Unhandled rejection:', error);
});

async function startBot() {
    await registerCommands();
    await client.login(token);
}

startBot().catch(error => {
    console.error('Bot startup failed:', error);
    process.exit(1);
});

process.on('SIGINT', () => {
    client.destroy();
    process.exit(0);
});

process.on('SIGTERM', () => {
    client.destroy();
    process.exit(0);
});
