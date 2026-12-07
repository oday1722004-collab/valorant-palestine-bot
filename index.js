const http = require('http');
const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');

const token = process.env.DISCORD_TOKEN;
const welcomeChannelId = process.env.WELCOME_CHANNEL_ID || '';
const prefix = process.env.PREFIX || '【PL】★ ';

if (!token) {
    console.error('❌ خطأ: لم يتم العثور على DISCORD_TOKEN في متغيرات البيئة (Environment Variables).');
    process.exit(1);
}

const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bot is running');
});

const port = process.env.PORT || 3000;
server.listen(port, () => {
    console.log(`🌐 HTTP server listening on port ${port}`);
});

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers
    ]
});

function formatNickname(currentName) {
    const cleanName = currentName.replace(/^【PL】★\s*/i, '').trim();
    return `${prefix}${cleanName}`.slice(0, 32);
}

client.once('ready', async () => {
    console.log(`البوت اشتغل: ${client.user.tag}`);

    for (const [, guild] of client.guilds.cache) {
        const members = await guild.members.fetch();
        for (const [, member] of members) {
            if (member.user.bot || member.id === guild.ownerId) continue;
            const baseName = member.nickname || member.user.globalName || member.user.username;
            const newNick = formatNickname(baseName);
            if (member.nickname !== newNick) {
                await member.setNickname(newNick).catch(() => {});
            }
        }
    }
});

client.on('guildMemberAdd', async (member) => {
    if (member.user.bot) return;

    const baseName = member.user.globalName || member.user.username;
    const newNick = formatNickname(baseName);
    await member.setNickname(newNick).catch(() => {});

    if (!welcomeChannelId) return;
    const channel = member.guild.channels.cache.get(welcomeChannelId);
    if (!channel) return;

    const embed = new EmbedBuilder()
        .setColor('#2b2d31')
        .setTitle('🎉 أهلاً بك في السيرفر!')
        .setDescription(`أهلاً يا ${member}! صار اسمك بالسيرفر: **${newNick}**`)
        .setThumbnail(member.user.displayAvatarURL({ dynamic: true }));

    await channel.send({ embeds: [embed] });
});

client.on('error', (err) => {
    console.error('❌ خطأ في اتصال البوت:', err);
});

process.on('unhandledRejection', (err) => {
    console.error('❌ خطأ غير معالج:', err);
});

client.login(token).catch((err) => {
    console.error('❌ فشل تسجيل الدخول بالديسكورد:', err);
});
