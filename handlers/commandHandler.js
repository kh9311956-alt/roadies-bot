const fs = require('fs');
const path = require('path');

function loadCommands(client) {
    const commandsPath = path.join(__dirname, '..', 'commands');

    if (!fs.existsSync(commandsPath)) {
        throw new Error('Commands folder not found!');
    }

    client.commands.clear();

    function readCommands(directory) {
        const files = fs.readdirSync(directory);

        for (const file of files) {
            const filePath = path.join(directory, file);
            const stat = fs.statSync(filePath);

            if (stat.isDirectory()) {
                readCommands(filePath);
                continue;
            }

            if (!file.endsWith('.js')) continue;

            try {
                const command = require(filePath);

                if (!command.data || !command.execute) {
                    console.warn(`Skipping invalid command: ${file}`);
                    continue;
                }

                client.commands.set(command.data.name, command);

                console.log(`Loaded command: ${command.data.name}`);
            } catch (error) {
                console.error(`Failed to load ${file}:`, error);
            }
        }
    }

    readCommands(commandsPath);

    console.log(`Total commands loaded: ${client.commands.size}`);

    return client.commands;
}

module.exports = { loadCommands };
