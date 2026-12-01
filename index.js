const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');
const { token, welcomeChannelId, prefix } = require('./config.json');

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

    const channel = member.guild.channels.cache.get(welcomeChannelId);
    if (!channel) return;

    const embed = new EmbedBuilder()
        .setColor('#2b2d31')
        .setTitle('🎉 أهلاً بك في السيرفر!')
        .setDescription(`أهلاً يا ${member}! صار اسمك بالسيرفر: **${newNick}**`)
        .setThumbnail(member.user.displayAvatarURL({ dynamic: true }));

    await channel.send({ embeds: [embed] });
});

client.login(token);