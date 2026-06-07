require('dotenv').config();
const { Client, GatewayIntentBits, Collection, REST, Routes, MessageFlags } = require('discord.js');
const fs = require('fs');
const path = require('path');
const express = require('express');

// Initialize the Discord client with required intents
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
    ]
});

// Create a collection for commands
client.commands = new Collection();
const commandsPath = path.join(__dirname, 'commands');

// Ensure the commands directory exists before reading
if (!fs.existsSync(commandsPath)) {
    fs.mkdirSync(commandsPath);
}
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

// Load commands into the collection and prepare for deployment
const slashCommands = [];
for (const file of commandFiles) {
    const filePath = path.join(commandsPath, file);
    const command = require(filePath);
    if ('data' in command && 'execute' in command) {
        client.commands.set(command.data.name, command);
        slashCommands.push(command.data.toJSON());
    } else {
        console.log(`[WARNING] The command at ${filePath} is missing a required "data" or "execute" property.`);
    }
}

// Load events
const eventsPath = path.join(__dirname, 'events');

// Ensure the events directory exists before reading
if (!fs.existsSync(eventsPath)) {
    fs.mkdirSync(eventsPath);
}
const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith('.js'));

for (const file of eventFiles) {
    const filePath = path.join(eventsPath, file);
    const event = require(filePath);
    if (event.once) {
        client.once(event.name, (...args) => event.execute(...args));
    } else {
        client.on(event.name, (...args) => event.execute(...args));
    }
}

// Deploy slash commands on startup
const rest = new REST().setToken(process.env.TOKEN);

(async () => {
    try {
        console.log(`Started refreshing ${slashCommands.length} application (/) commands.`);

        // The put method is used to fully refresh all commands in the guild with the current set
        const data = await rest.put(
            Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
            { body: slashCommands },
        );

        console.log(`Successfully reloaded ${data.length} application (/) commands.`);
    } catch (error) {
        // Log any errors related to command deployment
        console.error('Error deploying commands:', error);
    }
})();

// Command Interaction Handler
client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand()) return;

    const command = interaction.client.commands.get(interaction.commandName);

    if (!command) {
        console.error(`No command matching ${interaction.commandName} was found.`);
        return;
    }

    try {
        await command.execute(interaction);
    } catch (error) {
        console.error('Error executing command:', error);
        if (interaction.replied || interaction.deferred) {
            await interaction.followUp({ content: 'There was an error while executing this command!', flags: MessageFlags.Ephemeral });
        } else {
            await interaction.reply({ content: 'There was an error while executing this command!', flags: MessageFlags.Ephemeral });
        }
    }
});

// Login to Discord with the token
client.login(process.env.TOKEN);

// --- Web Dashboard (Express) Setup ---
const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static('public'));

// Middleware to check password
const checkPassword = (req, res, next) => {
    const pwd = req.headers['x-dashboard-password'];
    if (!process.env.DASHBOARD_PASSWORD || pwd === process.env.DASHBOARD_PASSWORD) {
        next();
    } else {
        res.status(401).json({ error: 'Unauthorized: Invalid Password' });
    }
};

app.get('/api/channels', checkPassword, async (req, res) => {
    try {
        const guild = client.guilds.cache.get(process.env.GUILD_ID);
        if (!guild) return res.status(404).json({ error: 'Guild not found' });
        
        const channels = guild.channels.cache
            .filter(c => c.type === 0 || c.type === 5) // GuildText (0) or GuildAnnouncement (5)
            .map(c => ({ id: c.id, name: c.name, category: c.parent ? c.parent.name : 'Uncategorized' }))
            .sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name));
            
        res.json(channels);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch channels' });
    }
});

app.post('/api/send-embed', checkPassword, async (req, res) => {
    try {
        const { channelId, title, description, color } = req.body;
        const channel = client.channels.cache.get(channelId);
        
        if (!channel) return res.status(404).json({ error: 'Channel not found' });
        
        const { EmbedBuilder } = require('discord.js');
        const embed = new EmbedBuilder()
            .setColor(color || '#5555ff')
            .setTimestamp()
            .setAuthor({ name: channel.guild.name, iconURL: channel.guild.iconURL() });
            
        if (title) embed.setTitle(title);
        if (description) embed.setDescription(description);
            
        await channel.send({ embeds: [embed] });
        res.json({ success: true });
    } catch (error) {
        console.error('Error sending embed:', error);
        res.status(500).json({ error: 'Failed to send embed' });
    }
});

app.listen(port, () => {
    console.log(`Web Dashboard is running at http://localhost:${port}`);
});
