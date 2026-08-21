const {
    Client,
    GatewayIntentBits,
    ChannelType,
    PermissionFlagsBits
} = require("discord.js");

require("dotenv").config();

// ======================================================
// KONFIGURACJA
// ======================================================

const TOKEN = process.env.TOKEN;
const GUILD_ID = process.env.GUILD_ID;

if (!TOKEN || !GUILD_ID) {
    console.error("❌ Brakuje TOKEN lub GUILD_ID w Variables na Renderze.");
    process.exit(1);
}

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers
    ]
});

// ======================================================
// ROLE
// ======================================================

const ROLES = [
    "👑 Minister MSWiA",
    "🏛️ Wiceminister MSWiA",
    "⭐ Dyrektor MSWiA",
    "🛡️ Kierownictwo MSWiA",
    "📋 Pracownik MSWiA",

    "👮 Policja",
    "🚒 Państwowa Straż Pożarna",
    "🚑 Państwowe Ratownictwo Medyczne",
    "🛣️ GDDKiA",
    "⛓️ Służba Więzienna",
    "🛂 Straż Graniczna",
    "🕵️ AWB",
    "🚦 Stołeczny Ośrodek Ruchu Drogowego",

    "🆕 Rekrut",
    "👤 Obywatel",

    "🔧 Administrator",
    "🛠️ Moderator",
    "🤖 Bot"
];

// ======================================================
// STRUKTURA SERWERA
// ======================================================

const STRUCTURE = [

    // --------------------------------------------------
    // INFORMACJE
    // --------------------------------------------------

    {
        category: "📌 INFORMACJE",
        channels: [
            "📢・ogłoszenia",
            "📜・regulamin",
            "📖・informacje",
            "❓・pomoc",
            "📰・aktualności",
            "📌・ważne-informacje"
        ]
    },

    // --------------------------------------------------
    // MSWiA
    // --------------------------------------------------

    {
        category: "🏛️ MINISTERSTWO MSWiA",
        channels: [
            "📢・komunikaty-mswia",
            "📜・zarządzenia-mswia",
            "📋・decyzje-mswia",
            "📁・dokumenty-mswia",
            "📝・wnioski-mswia",
            "📊・raporty-mswia",
            "📂・archiwum-mswia"
        ]
    },

    // --------------------------------------------------
    // KIEROWNICTWO
    // --------------------------------------------------

    {
        category: "👑 KIEROWNICTWO",
        channels: [
            "👑・gabinet-ministra",
            "🏛️・gabinet-wiceministra",
            "⭐・gabinet-dyrektora",
            "📋・narady",
            "🔒・kanał-kierownictwa"
        ]
    },

    // --------------------------------------------------
    // POLICJA
    // --------------------------------------------------

    {
        category: "👮 POLICJA",
        channels: [
            "📢・komunikaty-policji",
            "📋・informacje-policji",
            "📁・dokumenty-policji",
            "📝・wnioski-policji",
            "📊・raporty-policji"
        ]
    },

    // --------------------------------------------------
    // PSP
    // --------------------------------------------------

    {
        category: "🚒 PAŃSTWOWA STRAŻ POŻARNA",
        channels: [
            "📢・komunikaty-psp",
            "🔥・ochrona-przeciwpożarowa",
            "🚒・działania-ratownicze",
            "📁・dokumenty-psp",
            "📊・raporty-psp"
        ]
    },

    // --------------------------------------------------
    // PRM
    // --------------------------------------------------

    {
        category: "🚑 PAŃSTWOWE RATOWNICTWO MEDYCZNE",
        channels: [
            "📢・komunikaty-prm",
            "🚑・działania-ratownicze",
            "🏥・informacje-medyczne",
            "📁・dokumenty-prm",
            "📊・raporty-prm"
        ]
    },

    // --------------------------------------------------
    // GDDKiA
    // --------------------------------------------------

    {
        category: "🛣️ GDDKiA",
        channels: [
            "📢・komunikaty-gddkia",
            "🚧・utrudnienia-drogowe",
            "🛣️・stan-dróg",
            "📁・dokumenty-gddkia",
            "📊・raporty-gddkia"
        ]
    },

    // --------------------------------------------------
    // SŁUŻBA WIĘZIENNA
    // --------------------------------------------------

    {
        category: "⛓️ SŁUŻBA WIĘZIENNA",
        channels: [
            "📢・komunikaty-sw",
            "🏢・informacje-sw",
            "📁・dokumenty-sw",
            "📝・wnioski-sw",
            "📊・raporty-sw"
        ]
    },

    // --------------------------------------------------
    // STRAŻ GRANICZNA
    // --------------------------------------------------

    {
        category: "🛂 STRAŻ GRANICZNA",
        channels: [
            "📢・komunikaty-sg",
            "🛂・ochrona-granicy",
            "📋・kontrola-graniczna",
            "📁・dokumenty-sg",
            "📊・raporty-sg"
        ]
    },

    // --------------------------------------------------
    // AWB
    // --------------------------------------------------

    {
        category: "🕵️ AWB",
        channels: [
            "📢・komunikaty-awb",
            "🔎・informacje-awb",
            "📁・dokumenty-awb",
            "📝・wnioski-awb",
            "📊・raporty-awb"
        ]
    },

    // --------------------------------------------------
    // SORD
    // --------------------------------------------------

    {
        category: "🚦 STOŁECZNY OŚRODEK RUCHU DROGOWEGO",
        channels: [
            "📢・komunikaty-sord",
            "🚦・egzaminy",
            "🚗・ruch-drogowy",
            "📁・dokumenty-sord",
            "📊・raporty-sord"
        ]
    },

    // --------------------------------------------------
    // OBYWATELE
    // --------------------------------------------------

    {
        category: "👥 OBYWATELE",
        channels: [
            "📢・informacje-dla-obywateli",
            "❓・pytania-do-mswia",
            "📝・sprawy-obywatelskie",
            "📋・wnioski-obywatelskie",
            "📮・kontakt-z-mswia"
        ]
    },

    // --------------------------------------------------
    // TICKETY
    // --------------------------------------------------

    {
        category: "🎫 TICKETY",
        channels: [
            "🎫・stwórz-ticket",
            "📩・rekrutacja",
            "❓・pomoc",
            "📢・kontakt-mswia",
            "⚠️・skarga",
            "🔒・archiwum-ticketów"
        ]
    },

    // --------------------------------------------------
    // ADMINISTRACJA
    // --------------------------------------------------

    {
        category: "🔐 ADMINISTRACJA",
        channels: [
            "📋・logi-serwera",
            "👥・logi-użytkowników",
            "🔨・logi-moderacji",
            "🤖・logi-botów",
            "🎫・logi-ticketów"
        ]
    }
];

// ======================================================
// KANAŁY GŁOSOWE
// ======================================================

const VOICE_STRUCTURE = {
    category: "🔊 KANAŁY GŁOSOWE",
    channels: [
        "🔊・Poczekalnia",
        "🏛️・MSWiA",
        "👑・Gabinet Ministra",
        "⭐・Kierownictwo",
        "👮・Policja",
        "🚒・PSP",
        "🚑・PRM",
        "🛣️・GDDKiA",
        "⛓️・Służba Więzienna",
        "🛂・Straż Graniczna",
        "🕵️・AWB",
        "🚦・SORD"
    ]
};

// ======================================================
// TWORZENIE RÓL
// ======================================================

async function createRoles(guild) {

    console.log("🔄 Tworzenie ról...");

    for (const roleName of ROLES) {

        const exists = guild.roles.cache.find(
            role => role.name === roleName
        );

        if (exists) {
            console.log(`⏭️ Rola już istnieje: ${roleName}`);
            continue;
        }

        try {

            await guild.roles.create({
                name: roleName,
                reason: "Automatyczne tworzenie serwera MSWiA"
            });

            console.log(`✅ Utworzono rolę: ${roleName}`);

        } catch (error) {

            console.error(
                `❌ Błąd przy tworzeniu roli ${roleName}:`,
                error.message
            );
        }
    }
}

// ======================================================
// TWORZENIE KANAŁÓW TEKSTOWYCH
// ======================================================

async function createTextStructure(guild) {

    console.log("🔄 Tworzenie kanałów tekstowych...");

    for (const section of STRUCTURE) {

        let category = guild.channels.cache.find(
            channel =>
                channel.type === ChannelType.GuildCategory &&
                channel.name === section.category
        );

        if (!category) {

            try {

                category = await guild.channels.create({
                    name: section.category,
                    type: ChannelType.GuildCategory
                });

                console.log(`📁 Utworzono: ${section.category}`);

            } catch (error) {

                console.error(
                    `❌ Błąd kategorii ${section.category}:`,
                    error.message
                );

                continue;
            }
        }

        for (const channelName of section.channels) {

            const exists = guild.channels.cache.find(
                channel =>
                    channel.type === ChannelType.GuildText &&
                    channel.name === channelName &&
                    channel.parentId === category.id
            );

            if (exists) {
                console.log(`⏭️ Kanał już istnieje: ${channelName}`);
                continue;
            }

            try {

                await guild.channels.create({
                    name: channelName,
                    type: ChannelType.GuildText,
                    parent: category.id
                });

                console.log(`   💬 ${channelName}`);

            } catch (error) {

                console.error(
                    `   ❌ Błąd ${channelName}:`,
                    error.message
                );
            }
        }
    }
}

// ======================================================
// TWORZENIE KANAŁÓW GŁOSOWYCH
// ======================================================

async function createVoiceStructure(guild) {

    console.log("🔄 Tworzenie kanałów głosowych...");

    let category = guild.channels.cache.find(
        channel =>
            channel.type === ChannelType.GuildCategory &&
            channel.name === VOICE_STRUCTURE.category
    );

    if (!category) {

        category = await guild.channels.create({
            name: VOICE_STRUCTURE.category,
            type: ChannelType.GuildCategory
        });

        console.log(`📁 Utworzono: ${VOICE_STRUCTURE.category}`);
    }

    for (const channelName of VOICE_STRUCTURE.channels) {

        const exists = guild.channels.cache.find(
            channel =>
                channel.type === ChannelType.GuildVoice &&
                channel.name === channelName &&
                channel.parentId === category.id
        );

        if (exists) {
            console.log(`⏭️ Kanał głosowy istnieje: ${channelName}`);
            continue;
        }

        try {

            await guild.channels.create({
                name: channelName,
                type: ChannelType.GuildVoice,
                parent: category.id
            });

            console.log(`   🔊 ${channelName}`);

        } catch (error) {

            console.error(
                `❌ Błąd kanału głosowego ${channelName}:`,
                error.message
            );
        }
    }
}

// ======================================================
// USTAWIENIA KANAŁÓW
// ======================================================

async function configureChannels(guild) {

    console.log("🔐 Konfigurowanie kanałów...");

    const adminRole = guild.roles.cache.find(
        role => role.name === "🔧 Administrator"
    );

    const everyone = guild.roles.everyone;

    if (!adminRole) {
        console.log("⚠️ Nie znaleziono roli Administrator.");
        return;
    }

    // Kanały, które mają być tylko do odczytu
    const readOnlyChannels = [
        "📢・ogłoszenia",
        "📜・regulamin",
        "📢・komunikaty-mswia",
        "📜・zarządzenia-mswia",
        "📢・aktualności",
        "📌・ważne-informacje"
    ];

    for (const channelName of readOnlyChannels) {

        const channel = guild.channels.cache.find(
            c =>
                c.type === ChannelType.GuildText &&
                c.name === channelName
        );

        if (!channel) continue;

        try {

            await channel.permissionOverwrites.edit(
                everyone,
                {
                    SendMessages: false,
                    AddReactions: false
                }
            );

            await channel.permissionOverwrites.edit(
                adminRole,
                {
                    SendMessages: true,
                    AddReactions: true
                }
            );

            console.log(`🔒 Ustawiono kanał: ${channelName}`);

        } catch (error) {

            console.error(
                `❌ Nie udało się ustawić ${channelName}:`,
                error.message
            );
        }
    }
}

// ======================================================
// GŁÓWNY START
// ======================================================

client.once("ready", async () => {

    console.log("");
    console.log("==========================================");
    console.log("🇵🇱 MSWiA DISCORD SETUP");
    console.log("==========================================");

    console.log(`🤖 Bot: ${client.user.tag}`);

    try {

        const guild = await client.guilds.fetch(GUILD_ID);

        if (!guild) {
            console.error("❌ Nie znaleziono serwera.");
            return;
        }

        console.log(`🏛️ Serwer: ${guild.name}`);
        console.log("");

        await createRoles(guild);

        // Odświeżenie cache ról
        await guild.roles.fetch();

        await createTextStructure(guild);

        // Odświeżenie cache kanałów
        await guild.channels.fetch();

        await createVoiceStructure(guild);

        await guild.channels.fetch();

        await configureChannels(guild);

        console.log("");
        console.log("==========================================");
        console.log("✅ GOTOWE!");
        console.log("==========================================");
        console.log("🇵🇱 Serwer MSWiA został skonfigurowany.");
        console.log("📁 Kategorie: utworzone");
        console.log("💬 Kanały tekstowe: utworzone");
        console.log("🔊 Kanały głosowe: utworzone");
        console.log("🎖️ Role: utworzone");
        console.log("==========================================");

    } catch (error) {

        console.error("");
        console.error("❌ WYSTĄPIŁ BŁĄD:");
        console.error(error);
    }
});

// ======================================================
// LOGOWANIE
// ======================================================

client.login(TOKEN);
