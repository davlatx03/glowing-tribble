const { Telegraf, Markup } = require('telegraf');
const fs = require('fs');

const BOT_TOKEN = '7454263697:AAEJ9x3oIRDWkm60HP-3kdMbumKOnr1GPtc'; // tokenni shu yerga yozing
const CHANNEL_USERNAME = '@Nishon_ixtisoslashtirilgan';

const bot = new Telegraf(BOT_TOKEN);

// JSON fayl orqali ma’lumot saqlash
let data = { users: {}, classStats: {} };
if (fs.existsSync('data.json')) {
    data = JSON.parse(fs.readFileSync('data.json'));
}

// Start handler
bot.start(async (ctx) => {
    const userId = ctx.from.id.toString();
    const args = ctx.startPayload; // referal ID

    // Kanal a'zo tekshirish
    try {
        const member = await ctx.telegram.getChatMember(CHANNEL_USERNAME, userId);
        if (!['creator','administrator','member'].includes(member.status)) {
            return ctx.reply(`Iltimos kanalga ulaning: ${CHANNEL_USERNAME}`);
        }
    } catch(e) {
        return ctx.reply(`Iltimos kanalga ulaning: ${CHANNEL_USERNAME}`);
    }

    // Referal hisoblash
    if (args && data.users[args]) {
        data.users[args].referrals += 1;
        const refClass = data.users[args].class;
        if (!data.classStats[refClass]) data.classStats[refClass] = 0;
        data.classStats[refClass] += 1;
    }

    // Agar foydalanuvchi hali mavjud bo‘lmasa, sinf so‘rash
    if (!data.users[userId]) {
        ctx.reply("Iltimos sinfingizni kiriting (format: 5-11 va harf A/B/D, masalan: 8-B)");
    } else {
        showMenu(ctx);
    }
});


// Sinfni qabul qilish
bot.on('text', (ctx) => {
    const userId = ctx.from.id.toString();
    const text = ctx.message.text.toUpperCase();

    // Agar foydalanuvchi sinfni allaqachon tanlagan bo'lsa — matn handler ishlamaydi
    if (data.users[userId]) {
        return; // Hech narsa qilmaymiz, boshqa komandalar ishlaydi
    }

    // Faqat sinf tanlanmagan bo‘lsa format tekshiriladi
    if (!/^(5|6|7|8|9|10|11)-(A|B|D)$/.test(text)) {
        return ctx.reply("Noto‘g‘ri format! Masalan: 8-B, 7-B, 5-A, 11-A");
    }

    // Yangi foydalanuvchi uchun sinfni saqlash
    data.users[userId] = { class: text, referrals: 0 };
    if (!data.classStats[text]) data.classStats[text] = 0;

    fs.writeFileSync('data.json', JSON.stringify(data, null, 2));

    ctx.reply("Sinfingiz saqlandi!");
    showMenu(ctx);
});


// Menu funksiyasi
function showMenu(ctx) {
    ctx.reply("Bot menyusi:", Markup.inlineKeyboard([
        [Markup.button.callback('Referal', 'ref')],
        [Markup.button.callback('Natijam', 'my_results')],
        [Markup.button.callback('Statistika', 'stats')]
    ]));
}

// Callbacklar
bot.action('ref', (ctx) => {
    const userId = ctx.from.id.toString();
    const link = `https://t.me/${bot.botInfo.username}?start=${userId}`;
    ctx.reply(`📌 Sizning referal havolangiz:\n${link}\n\n🎉 DIQQAT! MAXSUS MUSOBAQA!\n🏫 Kanal: ${CHANNEL_USERNAME}\n🤖 Bot: @${bot.botInfo.username}`);
});

bot.action('my_results', (ctx) => {
    const userId = ctx.from.id.toString();
    if (!data.users[userId]) return ctx.reply("Sinfingiz hali tanlanmagan.");
    ctx.reply(`Siz ${data.users[userId].referrals} ta odam qo‘shdingiz!`);
});

bot.action('stats', (ctx) => {
    let statsText = "";
    for (let cls in data.classStats) {
        statsText += `${cls}: ${data.classStats[cls]} ta odam\n`;
    }
    ctx.reply(statsText || "Statistika mavjud emas.");
});


bot.launch();
console.log("Bot ishga tushdi!");

