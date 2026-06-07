# Community Bot for Class of 2029

A complete Discord.js v14 Node.js bot that automatically creates a professional Discord server structure for a student/developer community that will be used from 2026 until 2029.

## Features

- **Automated Server Setup**: Run a single slash command (`/setup`) to generate an entire professional server structure.
- **Roles Hierarchy**: Automatically creates a robust role structure (Founder, Co-Founder, Admin, Moderator, Developer, Designer, Student, Member).
- **Comprehensive Channel Categories**: Categorizes channels logically (Information, General, Education, Knowledge, Skills, Projects, Github, Career, Achievements, Private, Voice Channels).
- **Private Leadership Area**: Creates a secure category accessible only to Founders and Admins.
- **Professional Embedded Messages**: Automatically sends well-designed welcome messages, server goals, and rules into their respective channels.

## Requirements

- Node.js (v16.14.0 or newer is required for discord.js v14)
- A Discord Bot Token (from the [Discord Developer Portal](https://discord.com/developers/applications))
- Bot added to your server with `Administrator` permission

## Setup Instructions

1. **Clone or Download the Code**
   Make sure you have downloaded all the files into a single directory.

2. **Install Dependencies**
   Open your terminal in the directory where you saved the files and run:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   - Rename the `.env.example` file to `.env`.
   - Open `.env` in a text editor and fill in your bot details:
     - `TOKEN`: Your Discord bot token.
     - `CLIENT_ID`: Your Discord application's Client ID.
     - `GUILD_ID`: The ID of the Discord server where you want to deploy the bot.
   - *Note: To get the Server ID, you need to enable "Developer Mode" in your Discord settings (Advanced > Developer Mode).*

4. **Start the Bot**
   Run the following command to start the bot and register the slash commands:
   ```bash
   npm start
   ```

5. **Run the Setup**
   - Once the bot is online (you should see a console log saying `Ready!`), go to your Discord server.
   - Type `/setup` and hit enter.
   - *Note: Only members with Administrator privileges can use this command.*
   - Sit back and watch the bot build your entire community structure automatically!

## Directory Structure
- `index.js`: Main entry point, handles loading events and commands.
- `commands/setup.js`: Contains the logic for creating roles, channels, categories, and sending embed messages.
- `events/ready.js`: Handles the bot's initial startup and sets activity status.
- `.env`: Stores sensitive credentials.
- `package.json`: Manages project dependencies.

## Important Notes

- Do **NOT** share your `.env` file or bot token with anyone.
- The setup command creates everything from scratch. Running it on an already configured server will create duplicate categories/channels if they don't exactly match the bot's defined names. The bot attempts to prevent exact duplicates, but caution is advised.
