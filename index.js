const {
    Client,
    GatewayIntentBits,
    ChannelType,
    PermissionFlagsBits,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle
} = require("discord.js");

require("dotenv").config();

// ======================================================
// KONFIGURACJA
// ======================================================

const TOKEN = process.env.TOKEN;
const GUILD_ID = process.env.GUILD_ID;

if (!TOKEN || !GUILD_ID) {
    console.error("❌ Brakuje TOKEN lub GUILD_ID w Variables.");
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
// STRUKTURA
// ======================================================

const STRUCTURE = [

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

const VOICE_STRUCTURE = [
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
];

// ======================================================
// TWORZENIE RÓL
// ======================================================

async function createRoles(guild) {

    console.log("🔄 Sprawdzanie ról...");

    for (const roleName of ROLES) {

        const exists = guild.roles.cache.find(
            role => role.name === roleName
        );

        if (exists) continue;

        try {

            await guild.roles.create({
                name: roleName,
                reason: "Konfiguracja serwera MSWiA"
            });

            console.log(`✅ Rola: ${roleName}`);

        } catch (error) {

            console.error(
                `❌ Rola ${roleName}:`,
                error.message
            );
        }
    }
}

// ======================================================
// TWORZENIE STRUKTURY
// ======================================================

async function createStructure(guild) {

    console.log("🔄 Tworzenie struktury...");

    for (const section of STRUCTURE) {

        let category = guild.channels.cache.find(
            channel =>
                channel.type === ChannelType.GuildCategory &&
                channel.name === section.category
        );

        if (!category) {

            category = await guild.channels.create({
                name: section.category,
                type: ChannelType.GuildCategory
            });

            console.log(`📁 ${section.category}`);
        }

        for (const channelName of section.channels) {

            const exists = guild.channels.cache.find(
                channel =>
                    channel.type === ChannelType.GuildText &&
                    channel.name === channelName &&
                    channel.parentId === category.id
            );

            if (exists) continue;

            await guild.channels.create({
                name: channelName,
                type: ChannelType.GuildText,
                parent: category.id
            });

            console.log(`   💬 ${channelName}`);
        }
    }

    // Kategoria głosowa

    let voiceCategory = guild.channels.cache.find(
        channel =>
            channel.type === ChannelType.GuildCategory &&
            channel.name === "🔊 KANAŁY GŁOSOWE"
    );

    if (!voiceCategory) {

        voiceCategory = await guild.channels.create({
            name: "🔊 KANAŁY GŁOSOWE",
            type: ChannelType.GuildCategory
        });
    }

    for (const channelName of VOICE_STRUCTURE) {

        const exists = guild.channels.cache.find(
            channel =>
                channel.type === ChannelType.GuildVoice &&
                channel.name === channelName &&
                channel.parentId === voiceCategory.id
        );

        if (exists) continue;

        await guild.channels.create({
            name: channelName,
            type: ChannelType.GuildVoice,
            parent: voiceCategory.id
        });
    }
}

// ======================================================
// PANEL TICKETÓW
// ======================================================

async function setupTicketPanel(guild) {

    const channel = guild.channels.cache.find(
        channel =>
            channel.type === ChannelType.GuildText &&
            channel.name === "🎫・stwórz-ticket"
    );

    if (!channel) {
        console.log("❌ Nie znaleziono kanału ticketów.");
        return;
    }

    const messages = await channel.messages.fetch({
        limit: 50
    }).catch(() => null);

    if (messages) {

        const oldPanel = messages.find(
            message =>
                message.author.id === client.user.id &&
                message.embeds.length > 0 &&
                message.components.length > 0
        );

        if (oldPanel) {
            console.log("⏭️ Panel ticketów już istnieje.");
            return;
        }
    }

    const embed = new EmbedBuilder()
        .setTitle("🎫 CENTRUM TICKETÓW MSWiA")
        .setDescription(
            "Potrzebujesz pomocy?\n\n" +
            "Kliknij przycisk **Utwórz ticket**, aby rozpocząć prywatną rozmowę z administracją.\n\n" +
            "📩 **Rekrutacja**\n" +
            "❓ **Pomoc**\n" +
            "📢 **Kontakt z MSWiA**\n" +
            "⚠️ **Skarga**"
        )
        .setColor(0x1E90FF)
        .setFooter({
            text: "MSWiA • Centrum zgłoszeń"
        });

    const button = new ButtonBuilder()
        .setCustomId("mswia_create_ticket")
        .setLabel("Utwórz ticket")
        .setEmoji("🎫")
        .setStyle(ButtonStyle.Primary);

    const row = new ActionRowBuilder()
        .addComponents(button);

    await channel.send({
        embeds: [embed],
        components: [row]
    });

    console.log("✅ Panel ticketów został utworzony.");
}

// ======================================================
// LOGI
// ======================================================

async function sendTicketLog(guild, text) {

    const channel = guild.channels.cache.find(
        channel =>
            channel.type === ChannelType.GuildText &&
            channel.name === "🎫・logi-ticketów"
    );

    if (!channel) return;

    await channel.send({
        content: text
    }).catch(() => {});
}

// ======================================================
// TWORZENIE TICKETU
// ======================================================

async function createTicket(interaction) {

    const guild = interaction.guild;
    const user = interaction.user;

    const ticketCategory = guild.channels.cache.find(
        channel =>
            channel.type === ChannelType.GuildCategory &&
            channel.name === "🎫 TICKETY"
    );

    if (!ticketCategory) {

        await interaction.reply({
            content: "❌ Nie znaleziono kategorii ticketów.",
            ephemeral: true
        });

        return;
    }

    // Sprawdzanie istniejącego ticketu po ID użytkownika

    const existingTicket = guild.channels.cache.find(
        channel =>
            channel.type === ChannelType.GuildText &&
            channel.parentId === ticketCategory.id &&
            channel.topic === `ticket:${user.id}`
    );

    if (existingTicket) {

        await interaction.reply({
            content:
                `❌ Masz już otwarty ticket: ${existingTicket}`,
            ephemeral: true
        });

        return;
    }

    const adminRole = guild.roles.cache.find(
        role => role.name === "🔧 Administrator"
    );

    const moderatorRole = guild.roles.cache.find(
        role => role.name === "🛠️ Moderator"
    );

    const permissionOverwrites = [
        {
            id: guild.roles.everyone.id,
            deny: [
                PermissionFlagsBits.ViewChannel
            ]
        },
        {
            id: user.id,
            allow: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.SendMessages,
                PermissionFlagsBits.ReadMessageHistory,
                PermissionFlagsBits.AttachFiles,
                PermissionFlagsBits.EmbedLinks
            ]
        }
    ];

    if (adminRole) {

        permissionOverwrites.push({
            id: adminRole.id,
            allow: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.SendMessages,
                PermissionFlagsBits.ReadMessageHistory,
                PermissionFlagsBits.ManageMessages
            ]
        });
    }

    if (moderatorRole) {

        permissionOverwrites.push({
            id: moderatorRole.id,
            allow: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.SendMessages,
                PermissionFlagsBits.ReadMessageHistory
            ]
        });
    }

    const safeName = user.username
        .toLowerCase()
        .replace(/[^a-z0-9-_]/g, "")
        .slice(0, 20);

    const ticketChannel = await guild.channels.create({
        name: `ticket-${safeName}`,
        type: ChannelType.GuildText,
        parent: ticketCategory.id,
        topic: `ticket:${user.id}`,
        permissionOverwrites
    });

    const embed = new EmbedBuilder()
        .setTitle("🎫 TICKET MSWiA")
        .setDescription(
            `Witaj ${user}!\n\n` +
            "Opisz dokładnie swoją sprawę.\n" +
            "Administracja odpowie tutaj tak szybko, jak będzie to możliwe.\n\n" +
            "🔒 Po zakończeniu sprawy kliknij **Zamknij ticket**."
        )
        .setColor(0x1E90FF)
        .setFooter({
            text: "MSWiA • Centrum zgłoszeń"
        });

    const closeButton = new ButtonBuilder()
        .setCustomId("mswia_close_ticket")
        .setLabel("Zamknij ticket")
        .setEmoji("🔒")
        .setStyle(ButtonStyle.Danger);

    const row = new ActionRowBuilder()
        .addComponents(closeButton);

    await ticketChannel.send({
        content: `${user}`,
        embeds: [embed],
        components: [row]
    });

    await interaction.reply({
        content:
            `✅ Ticket został utworzony: ${ticketChannel}`,
        ephemeral: true
    });

    await sendTicketLog(
        guild,
        `🎫 **NOWY TICKET**\n` +
        `👤 Użytkownik: ${user.tag}\n` +
        `📁 Kanał: ${ticketChannel.name}`
    );
}

// ======================================================
// ZAMYKANIE TICKETU
// ======================================================

async function closeTicket(interaction) {

    const channel = interaction.channel;

    if (
        !channel ||
        channel.type !== ChannelType.GuildText ||
        !channel.name.startsWith("ticket-")
    ) {

        await interaction.reply({
            content: "❌ To nie jest kanał ticketu.",
            ephemeral: true
        });

        return;
    }

    const guild = interaction.guild;

    await interaction.reply({
        content:
            "🔒 Ticket zostanie zamknięty za **5 sekund**."
    });

    await sendTicketLog(
        guild,
        `🔒 **ZAMKNIĘTO TICKET**\n` +
        `👤 Zamknął: ${interaction.user.tag}\n` +
        `📁 Kanał: ${channel.name}`
    );

    setTimeout(async () => {

        await channel.delete().catch(() => {});

    }, 5000);
}

// ======================================================
// INTERAKCJE
// ======================================================

client.on("interactionCreate", async interaction => {

    if (!interaction.isButton()) return;

    try {

        if (interaction.customId === "mswia_create_ticket") {

            await createTicket(interaction);
            return;
        }

        if (interaction.customId === "mswia_close_ticket") {

            await closeTicket(interaction);
            return;
        }

    } catch (error) {

        console.error("❌ Błąd interakcji:", error);

        if (!interaction.replied && !interaction.deferred) {

            await interaction.reply({
                content:
                    "❌ Wystąpił błąd podczas wykonywania operacji.",
                ephemeral: true
            }).catch(() => {});
        }
    }
});

// ======================================================
// NOWY UŻYTKOWNIK
// ======================================================

client.on("guildMemberAdd", async member => {

    const role = member.guild.roles.cache.find(
        role => role.name === "👤 Obywatel"
    );

    if (role) {

        await member.roles.add(role).catch(error => {
            console.error(
                "❌ Nie udało się nadać roli Obywatel:",
                error.message
            );
        });
    }
});

// ======================================================
// START
// ======================================================

client.once("ready", async () => {

    console.log("");
    console.log("==========================================");
    console.log("🇵🇱 MSWiA BOT");
    console.log("==========================================");
    console.log(`🤖 Zalogowano jako: ${client.user.tag}`);

    try {

        const guild = await client.guilds.fetch(GUILD_ID);

        if (!guild) {

            console.error("❌ Nie znaleziono serwera.");
            return;
        }

        await guild.roles.fetch();
        await guild.channels.fetch();

        console.log(`🏛️ Serwer: ${guild.name}`);

        await createRoles(guild);

        await guild.roles.fetch();

        await createStructure(guild);

        await guild.channels.fetch();

        // WAŻNE — panel ticketów

        await setupTicketPanel(guild);

        client.user.setActivity("MSWiA 🇵🇱");

        console.log("");
        console.log("==========================================");
        console.log("✅ MSWiA GOTOWE");
        console.log("🎫 SYSTEM TICKETÓW AKTYWNY");
        console.log("==========================================");

    } catch (error) {

        console.error("❌ Błąd podczas uruchamiania:", error);
    }
});

// ======================================================
// LOGOWANIE
// ======================================================

client.login(TOKEN);
