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
const { setupFeatures, registerFeatureHandlers } = require("./features");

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

registerFeatureHandlers(client);

// ======================================================
// ROLE
// ======================================================

const ROLES = [
    "👑 Minister MSWiA",
    "🏛️ Wiceminister MSWiA",
    "⭐ Dyrektor",
    "🛡️ Kierownictwo MSWiA",
    "👮 Funkcjonariusz",
    "🆕 Rekrut",
    "👤 Obywatel",

    "👮 Policja",
    "🚒 Państwowa Straż Pożarna",
    "🚑 Państwowe Ratownictwo Medyczne",
    "🛣️ GDDKiA",
    "⛓️ Służba Więzienna",
    "🛂 Straż Graniczna",
    "🕵️ AWB",
    "🚦 Stołeczny Ośrodek Ruchu Drogowego",

    "🔧 Administrator",
    "🛠️ Moderator",
    "🤖 Bot"
];

// ======================================================
// RODZAJE TICKETÓW
// ======================================================

const TICKET_TYPES = [
    {
        id: "pomoc",
        label: "Pomoc ogólna",
        emoji: "📨",
        style: ButtonStyle.Danger
    },
    {
        id: "rekrutacja",
        label: "Rekrutacja MSWiA",
        emoji: "📨",
        style: ButtonStyle.Success
    },
    {
        id: "podanie",
        label: "Podanie do służby",
        emoji: "📨",
        style: ButtonStyle.Success
    },
    {
        id: "urlop",
        label: "Urlop / Nieobecność",
        emoji: "📨",
        style: ButtonStyle.Success
    },
    {
        id: "zwolnienie",
        label: "Zwolnienie ze służby",
        emoji: "📨",
        style: ButtonStyle.Success
    },
    {
        id: "skarga_funkcjonariusz",
        label: "Skarga na funkcjonariusza",
        emoji: "📨",
        style: ButtonStyle.Primary
    },
    {
        id: "skarga_obywatel",
        label: "Skarga na obywatela",
        emoji: "📨",
        style: ButtonStyle.Primary
    },
    {
        id: "policja",
        label: "Sprawa Policji",
        emoji: "📨",
        style: ButtonStyle.Primary
    },
    {
        id: "psp",
        label: "Sprawa PSP",
        emoji: "📨",
        style: ButtonStyle.Primary
    },
    {
        id: "prm",
        label: "Sprawa PRM",
        emoji: "📨",
        style: ButtonStyle.Primary
    },
    {
        id: "gddkia",
        label: "Sprawa GDDKiA",
        emoji: "📨",
        style: ButtonStyle.Primary
    },
    {
        id: "sw",
        label: "Sprawa Służby Więziennej",
        emoji: "📨",
        style: ButtonStyle.Primary
    },
    {
        id: "sg",
        label: "Sprawa Straży Granicznej",
        emoji: "📨",
        style: ButtonStyle.Primary
    },
    {
        id: "awb",
        label: "Sprawa ABW",
        emoji: "📨",
        style: ButtonStyle.Primary
    },
    {
        id: "sord",
        label: "Sprawa SORD",
        emoji: "📨",
        style: ButtonStyle.Primary
    },
    {
        id: "pochwala",
        label: "Pochwała / Odznaczenie",
        emoji: "📨",
        style: ButtonStyle.Success
    },
    {
        id: "pilna",
        label: "Pilna interwencja",
        emoji: "📨",
        style: ButtonStyle.Danger
    },
    {
        id: "wniosek_minister",
        label: "Wniosek o rolę: Minister",
        emoji: "👑",
        style: ButtonStyle.Success,
        roleRequest: "minister"
    },
    {
        id: "wniosek_wiceminister",
        label: "Wniosek o rolę: Wiceminister",
        emoji: "🏛️",
        style: ButtonStyle.Success,
        roleRequest: "wiceminister"
    },
    {
        id: "wniosek_dyrektor",
        label: "Wniosek o rolę: Dyrektor",
        emoji: "⭐",
        style: ButtonStyle.Success,
        roleRequest: "dyrektor"
    },
    {
        id: "kierownictwo",
        label: "Kontakt z Kierownictwem",
        emoji: "📨",
        style: ButtonStyle.Secondary
    }
];

// ======================================================
// STRUKTURA SERWERA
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
            "🧾・stwórz-ticket",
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

const VOICE_CHANNELS = [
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
// NORMALIZACJA
// ======================================================

function normalizeChannelName(name) {
    return name
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]/g, "");
}

// ======================================================
// POBIERANIE ROLI
// ======================================================

function getRole(guild, roleName) {
    return guild.roles.cache.find(
        role => role.name === roleName
    );
}

// ======================================================
// ROLĘ, KTÓRE ZAWSZE MAJĄ DOSTĘP DO ADMINISTRACJI
// ======================================================

function getAdminRoles(guild) {

    return [
        getRole(guild, "🔧 Administrator"),
        getRole(guild, "🛠️ Moderator")
    ].filter(Boolean);
}

// ======================================================
// UPRAWNIENIA KATEGORII
// ======================================================

function getCategoryRoles(categoryName) {

    // PUBLICZNE
    if (categoryName === "📌 INFORMACJE") {
        return [
            "👑 Minister MSWiA",
            "🏛️ Wiceminister MSWiA",
            "⭐ Dyrektor",
            "🛡️ Kierownictwo MSWiA",
            "👮 Funkcjonariusz",
            "🆕 Rekrut",
            "👤 Obywatel",
            "🔧 Administrator",
            "🛠️ Moderator",
            "🤖 Bot"
        ];
    }

    // MSWIA
    if (categoryName === "🏛️ MINISTERSTWO MSWiA") {
        return [
            "👑 Minister MSWiA",
            "🏛️ Wiceminister MSWiA",
            "⭐ Dyrektor",
            "🛡️ Kierownictwo MSWiA",
            "👮 Funkcjonariusz",
            "🆕 Rekrut",
            "🔧 Administrator",
            "🛠️ Moderator",
            "🤖 Bot"
        ];
    }

    // KIEROWNICTWO
    if (categoryName === "👑 KIEROWNICTWO") {
        return [
            "👑 Minister MSWiA",
            "🏛️ Wiceminister MSWiA",
            "⭐ Dyrektor",
            "🛡️ Kierownictwo MSWiA",
            "🔧 Administrator",
            "🛠️ Moderator",
            "🤖 Bot"
        ];
    }

    // POLICJA
    if (categoryName === "👮 POLICJA") {
        return [
            "👑 Minister MSWiA",
            "🏛️ Wiceminister MSWiA",
            "⭐ Dyrektor",
            "🛡️ Kierownictwo MSWiA",
            "👮 Policja",
            "🔧 Administrator",
            "🛠️ Moderator",
            "🤖 Bot"
        ];
    }

    // PSP
    if (categoryName === "🚒 PAŃSTWOWA STRAŻ POŻARNA") {
        return [
            "👑 Minister MSWiA",
            "🏛️ Wiceminister MSWiA",
            "⭐ Dyrektor",
            "🛡️ Kierownictwo MSWiA",
            "🚒 Państwowa Straż Pożarna",
            "🔧 Administrator",
            "🛠️ Moderator",
            "🤖 Bot"
        ];
    }

    // PRM
    if (categoryName === "🚑 PAŃSTWOWE RATOWNICTWO MEDYCZNE") {
        return [
            "👑 Minister MSWiA",
            "🏛️ Wiceminister MSWiA",
            "⭐ Dyrektor",
            "🛡️ Kierownictwo MSWiA",
            "🚑 Państwowe Ratownictwo Medyczne",
            "🔧 Administrator",
            "🛠️ Moderator",
            "🤖 Bot"
        ];
    }

    // GDDKIA
    if (categoryName === "🛣️ GDDKiA") {
        return [
            "👑 Minister MSWiA",
            "🏛️ Wiceminister MSWiA",
            "⭐ Dyrektor",
            "🛡️ Kierownictwo MSWiA",
            "🛣️ GDDKiA",
            "🔧 Administrator",
            "🛠️ Moderator",
            "🤖 Bot"
        ];
    }

    // SW
    if (categoryName === "⛓️ SŁUŻBA WIĘZIENNA") {
        return [
            "👑 Minister MSWiA",
            "🏛️ Wiceminister MSWiA",
            "⭐ Dyrektor",
            "🛡️ Kierownictwo MSWiA",
            "⛓️ Służba Więzienna",
            "🔧 Administrator",
            "🛠️ Moderator",
            "🤖 Bot"
        ];
    }

    // SG
    if (categoryName === "🛂 STRAŻ GRANICZNA") {
        return [
            "👑 Minister MSWiA",
            "🏛️ Wiceminister MSWiA",
            "⭐ Dyrektor",
            "🛡️ Kierownictwo MSWiA",
            "🛂 Straż Graniczna",
            "🔧 Administrator",
            "🛠️ Moderator",
            "🤖 Bot"
        ];
    }

    // AWB
    if (categoryName === "🕵️ AWB") {
        return [
            "👑 Minister MSWiA",
            "🏛️ Wiceminister MSWiA",
            "⭐ Dyrektor",
            "🛡️ Kierownictwo MSWiA",
            "🕵️ AWB",
            "🔧 Administrator",
            "🛠️ Moderator",
            "🤖 Bot"
        ];
    }

    // SORD
    if (categoryName === "🚦 STOŁECZNY OŚRODEK RUCHU DROGOWEGO") {
        return [
            "👑 Minister MSWiA",
            "🏛️ Wiceminister MSWiA",
            "⭐ Dyrektor",
            "🛡️ Kierownictwo MSWiA",
            "🚦 Stołeczny Ośrodek Ruchu Drogowego",
            "🔧 Administrator",
            "🛠️ Moderator",
            "🤖 Bot"
        ];
    }

    // OBYWATELE
    if (categoryName === "👥 OBYWATELE") {
        return [
            "👤 Obywatel",
            "🆕 Rekrut",
            "👮 Funkcjonariusz",
            "👑 Minister MSWiA",
            "🏛️ Wiceminister MSWiA",
            "⭐ Dyrektor",
            "🛡️ Kierownictwo MSWiA",
            "🔧 Administrator",
            "🛠️ Moderator",
            "🤖 Bot"
        ];
    }

    // TICKETY
    if (categoryName === "🎫 TICKETY") {
        return [
            "👤 Obywatel",
            "🆕 Rekrut",
            "👮 Funkcjonariusz",
            "👑 Minister MSWiA",
            "🏛️ Wiceminister MSWiA",
            "⭐ Dyrektor",
            "🛡️ Kierownictwo MSWiA",
            "🔧 Administrator",
            "🛠️ Moderator",
            "🤖 Bot"
        ];
    }

    // ADMINISTRACJA
    if (categoryName === "🔐 ADMINISTRACJA") {
        return [
            "👑 Minister MSWiA",
            "🏛️ Wiceminister MSWiA",
            "⭐ Dyrektor",
            "🛡️ Kierownictwo MSWiA",
            "🔧 Administrator",
            "🛠️ Moderator",
            "🤖 Bot"
        ];
    }

    return [];
}

// ======================================================
// BUDOWANIE UPRAWNIEŃ
// ======================================================

function buildPermissionOverwrites(guild, allowedRoleNames) {

    const overwrites = [
        {
            id: guild.roles.everyone.id,
            deny: [
                PermissionFlagsBits.ViewChannel
            ]
        }
    ];

    for (const roleName of allowedRoleNames) {

        const role = getRole(guild, roleName);

        if (!role) continue;

        overwrites.push({
            id: role.id,
            allow: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.ReadMessageHistory,
                PermissionFlagsBits.SendMessages
            ]
        });
    }

    return overwrites;
}

// ======================================================
// USTAWIANIE UPRAWNIEŃ KANAŁÓW
// ======================================================

async function applyChannelPermissions(guild) {

    console.log("");
    console.log("🔐 Ustawianie widoczności kanałów...");

    await guild.channels.fetch();
    await guild.roles.fetch();

    for (const section of STRUCTURE) {

        const category = guild.channels.cache.find(
            channel =>
                channel.type === ChannelType.GuildCategory &&
                channel.name === section.category
        );

        if (!category) continue;

        const allowedRoles =
            getCategoryRoles(section.category);

        const overwrites =
            buildPermissionOverwrites(
                guild,
                allowedRoles
            );

        try {

            await category.permissionOverwrites.set(
                overwrites,
                "Automatyczne ustawienie widoczności MSWiA"
            );

            console.log(
                `🔐 Kategoria: ${section.category}`
            );

        } catch (error) {

            console.error(
                `❌ Błąd uprawnień kategorii ${section.category}:`,
                error.message
            );
        }

        for (const channelName of section.channels) {

            const channel =
                guild.channels.cache.find(
                    ch =>
                        ch.type === ChannelType.GuildText &&
                        ch.name === channelName &&
                        ch.parentId === category.id
                );

            if (!channel) continue;

            try {

                await channel.permissionOverwrites.set(
                    overwrites,
                    "Automatyczne ustawienie widoczności MSWiA"
                );

            } catch (error) {

                console.error(
                    `❌ Błąd uprawnień #${channel.name}:`,
                    error.message
                );
            }
        }
    }

    console.log("✅ Widoczność kanałów ustawiona.");
}

// ======================================================
// TWORZENIE RÓL
// ======================================================

async function createRoles(guild) {

    console.log("🔄 Sprawdzanie ról...");

    for (const roleName of ROLES) {

        const exists = guild.roles.cache.some(
            role => role.name === roleName
        );

        if (exists) continue;

        try {

            await guild.roles.create({
                name: roleName,
                reason: "Konfiguracja serwera MSWiA"
            });

            console.log(
                `✅ Utworzono rolę: ${roleName}`
            );

        } catch (error) {

            console.error(
                `❌ Nie można utworzyć roli ${roleName}:`,
                error.message
            );
        }
    }
}

// ======================================================
// TWORZENIE STRUKTURY
// ======================================================

async function createStructure(guild) {

    console.log("🔄 Sprawdzanie struktury serwera...");

    for (const section of STRUCTURE) {

        let category =
            guild.channels.cache.find(
                channel =>
                    channel.type === ChannelType.GuildCategory &&
                    channel.name === section.category
            );

        if (!category) {

            try {

                category =
                    await guild.channels.create({
                        name: section.category,
                        type: ChannelType.GuildCategory
                    });

                console.log(
                    `📁 Utworzono: ${section.category}`
                );

            } catch (error) {

                console.error(
                    `❌ Kategoria ${section.category}:`,
                    error.message
                );

                continue;
            }
        }

        for (const channelName of section.channels) {

            const exists =
                guild.channels.cache.find(
                    channel =>
                        channel.type === ChannelType.GuildText &&
                        channel.name === channelName &&
                        channel.parentId === category.id
                );

            if (exists) continue;

            try {

                await guild.channels.create({
                    name: channelName,
                    type: ChannelType.GuildText,
                    parent: category.id
                });

                console.log(
                    `   💬 ${channelName}`
                );

            } catch (error) {

                console.error(
                    `❌ Kanał ${channelName}:`,
                    error.message
                );
            }
        }
    }

    // ==================================================
    // KANAŁY GŁOSOWE
    // ==================================================

    let voiceCategory =
        guild.channels.cache.find(
            channel =>
                channel.type === ChannelType.GuildCategory &&
                channel.name === "🔊 KANAŁY GŁOSOWE"
        );

    if (!voiceCategory) {

        voiceCategory =
            await guild.channels.create({
                name: "🔊 KANAŁY GŁOSOWE",
                type: ChannelType.GuildCategory
            });

        console.log(
            "🔊 Utworzono kategorię głosową."
        );
    }

    for (const channelName of VOICE_CHANNELS) {

        const exists =
            guild.channels.cache.find(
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
// ZNAJDOWANIE PANELU TICKETÓW
// ======================================================

function findTicketPanelChannels(guild) {

    return guild.channels.cache.filter(channel => {
        if (channel.type !== ChannelType.GuildText) return false;

        const normalized = normalizeChannelName(channel.name);
        return normalized.endsWith("stworz-ticket") ||
            (normalized.includes("stworz") && normalized.includes("ticket"));
    });
}

// Zachowujemy pojedynczy kanał jako pomocniczy wybór dla pozostałych funkcji.
function findTicketPanelChannel(guild) {
    return findTicketPanelChannels(guild).first() || null;
}

// ======================================================
// BUDOWANIE PRZYCISKÓW
// ======================================================

function buildTicketRows() {

    const rows = [];

    for (
        let i = 0;
        i < TICKET_TYPES.length;
        i += 5
    ) {

        const row =
            new ActionRowBuilder();

        const part =
            TICKET_TYPES.slice(
                i,
                i + 5
            );

        for (const ticket of part) {

            row.addComponents(
                new ButtonBuilder()
                    .setCustomId(
                        `ticket_${ticket.id}`
                    )
                    .setLabel(
                        ticket.label
                    )
                    .setEmoji(
                        ticket.emoji
                    )
                    .setStyle(
                        ticket.style
                    )
            );
        }

        rows.push(row);
    }

    return rows;
}

// ======================================================
// PANEL TICKETÓW
// ======================================================

async function setupTicketPanel(guild) {

    const channels = findTicketPanelChannels(guild);

    if (channels.size === 0) {
        console.error("❌ Nie znaleziono kanału ticketów.");
        return false;
    }

    const embed = new EmbedBuilder()
        .setTitle("🇵🇱 MSWiA • SYSTEM TICKETÓW")
        .setDescription(
            "Witaj w centrum obsługi **MSWiA**.\\n\\n" +
            "Wybierz poniżej odpowiednią kategorię sprawy.\\n\\n" +
            "**Zasady:**\\n" +
            "• Wybierz właściwy rodzaj ticketu.\\n" +
            "• Nie twórz kilku ticketów w tej samej sprawie.\\n" +
            "• Opisz dokładnie swoją sprawę.\\n" +
            "• W razie potrzeby dołącz dowody lub screeny.\\n\\n" +
            "🔒 Po zakończeniu sprawy ticket zostanie zamknięty przez obsługę."
        )
        .setColor(0x123B6D)
        .setFooter({ text: "MSWiA • System Ticketów" });

    const rows = buildTicketRows();
    let createdAny = false;

    for (const channel of channels.values()) {
        console.log(`🎫 Sprawdzanie panelu ticketów: #${channel.name}`);

        const messages = await channel.messages.fetch({ limit: 100 }).catch(error => {
            console.error(`❌ Nie można pobrać wiadomości z #${channel.name}:`, error.message);
            return null;
        });

        if (!messages) continue;

        const existingPanel = messages.find(message =>
            message.author.id === client.user.id &&
            message.embeds.length > 0 &&
            message.components.length > 0 &&
            message.components.some(row =>
                row.components.some(component =>
                    component.customId?.startsWith("ticket_")
                )
            )
        );

        if (existingPanel) {
            // Aktualizujemy komponenty istniejącego panelu, aby przywrócić
            // także przyciski wniosków o role: Minister, Wiceminister i Dyrektor.
            await existingPanel.edit({
                embeds: existingPanel.embeds,
                components: rows
            }).catch(error => {
                console.error(`❌ Nie udało się zaktualizować panelu na #${channel.name}:`, error.message);
            });
            console.log(`🔄 Zaktualizowano panel ticketów na #${channel.name}.`);
            continue;
        }

        await channel.send({ embeds: [embed], components: rows });
        console.log(`✅ Panel MSWiA został wysłany na #${channel.name}.`);
        createdAny = true;
    }

    return createdAny;
}

// ======================================================
// LOGI TICKETÓW
// ======================================================

async function sendTicketLog(guild, text) {

    const logChannel =
        guild.channels.cache.find(
            channel =>
                channel.type === ChannelType.GuildText &&
                normalizeChannelName(
                    channel.name
                ) === "logiticketow"
        );

    if (!logChannel) return;

    await logChannel.send({
        content: text
    }).catch(() => {});
}

// ======================================================
// TWORZENIE TICKETU
// ======================================================

async function createTicket(
    interaction,
    ticketType
) {

    const guild =
        interaction.guild;

    const user =
        interaction.user;

    const category =
        guild.channels.cache.find(
            channel =>
                channel.type === ChannelType.GuildCategory &&
                normalizeChannelName(
                    channel.name
                ) === "tickety"
        );

    if (!category) {

        return interaction.editReply({
            content:
                "❌ Nie znaleziono kategorii ticketów."
        });
    }

    const existing =
        guild.channels.cache.find(
            channel =>
                channel.type === ChannelType.GuildText &&
                channel.parentId === category.id &&
                channel.topic ===
                    `ticket:${user.id}`
        );

    if (existing) {

        return interaction.editReply({
            content:
                `❌ Masz już otwarty ticket: ${existing}`
        });
    }

    const staffRoleNames = [
        "👑 Minister MSWiA",
        "🏛️ Wiceminister MSWiA",
        "⭐ Dyrektor",
        "🛡️ Kierownictwo MSWiA",
        "🔧 Administrator",
        "🛠️ Moderator"
    ];

    const permissionOverwrites = [
        {
            id:
                guild.roles.everyone.id,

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

    for (const roleName of staffRoleNames) {

        const role =
            getRole(
                guild,
                roleName
            );

        if (!role) continue;

        permissionOverwrites.push({
            id: role.id,

            allow: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.SendMessages,
                PermissionFlagsBits.ReadMessageHistory,
                PermissionFlagsBits.AttachFiles,
                PermissionFlagsBits.EmbedLinks,
                PermissionFlagsBits.ManageMessages
            ]
        });
    }

    const safeUsername =
        user.username
            .toLowerCase()
            .replace(
                /[^a-z0-9]/g,
                ""
            )
            .slice(
                0,
                18
            ) ||
        "uzytkownik";

    const ticketChannel =
        await guild.channels.create({

            name:
                `ticket-${safeUsername}`,

            type:
                ChannelType.GuildText,

            parent:
                category.id,

            topic:
                `ticket:${user.id}`,

            permissionOverwrites
        });

    const embed =
        new EmbedBuilder()
            .setTitle(
                `🎫 ${ticketType.label}`
            )
            .setDescription(
                `Witaj ${user}!\n\n` +

                `**Kategoria:** ${ticketType.label}\n\n` +

                "Opisz dokładnie swoją sprawę.\n" +
                "Obsługa MSWiA odpowie tutaj tak szybko, jak będzie to możliwe.\n\n" +

                "📎 Możesz przesłać screeny lub inne dowody.\n\n" +

                "🔒 Po zakończeniu sprawy użyj przycisku **Zamknij ticket**."
            )
            .setColor(
                0x123B6D
            )
            .setFooter({
                text:
                    "MSWiA • Centrum Obsługi"
            });

    const closeButton =
        new ButtonBuilder()
            .setCustomId(
                "close_ticket"
            )
            .setLabel(
                "Zamknij ticket"
            )
            .setEmoji(
                "🔒"
            )
            .setStyle(
                ButtonStyle.Danger
            );

    const rows = [];

    if (ticketType.roleRequest) {
        const approveButton = new ButtonBuilder()
            .setCustomId(`role_approve:${ticketType.roleRequest}`)
            .setLabel("Zatwierdź wniosek")
            .setEmoji("✅")
            .setStyle(ButtonStyle.Success);

        const rejectButton = new ButtonBuilder()
            .setCustomId(`role_reject:${ticketType.roleRequest}`)
            .setLabel("Odrzuć wniosek")
            .setEmoji("❌")
            .setStyle(ButtonStyle.Danger);

        rows.push(
            new ActionRowBuilder().addComponents(
                approveButton,
                rejectButton
            )
        );
    }

    rows.push(
        new ActionRowBuilder().addComponents(closeButton)
    );

    await ticketChannel.send({
        content: `${user}`,
        embeds: [embed],
        components: rows
    });

    await interaction.editReply({
        content:
            `✅ Utworzono ticket: ${ticketChannel}`
    });

    await sendTicketLog(
        guild,

        `🎫 **NOWY TICKET**\n` +
        `👤 Użytkownik: ${user.tag}\n` +
        `📂 Typ: ${ticketType.label}\n` +
        `📌 Kanał: ${ticketChannel}`
    );
}

// ======================================================
// ZAMYKANIE TICKETU
// ======================================================

async function closeTicket(interaction) {

    const channel =
        interaction.channel;

    if (
        !channel ||
        channel.type !== ChannelType.GuildText ||
        !channel.name.startsWith("ticket-")
    ) {

        return interaction.reply({
            content:
                "❌ To nie jest kanał ticketu.",
            ephemeral: true
        });
    }

    const guild =
        interaction.guild;

    const member =
        await guild.members.fetch(
            interaction.user.id
        );

    const isAdmin =
        member.permissions.has(
            PermissionFlagsBits.Administrator
        );

    const adminRole =
        getRole(
            guild,
            "🔧 Administrator"
        );

    const moderatorRole =
        getRole(
            guild,
            "🛠️ Moderator"
        );

    const isStaff =
        isAdmin ||
        (
            adminRole &&
            member.roles.cache.has(
                adminRole.id
            )
        ) ||
        (
            moderatorRole &&
            member.roles.cache.has(
                moderatorRole.id
            )
        );

    const ticketOwnerId =
        channel.topic?.replace(
            "ticket:",
            ""
        );

    if (
        !isStaff &&
        interaction.user.id !== ticketOwnerId
    ) {

        return interaction.reply({
            content:
                "❌ Nie masz dostępu do zamknięcia tego ticketu.",
            ephemeral: true
        });
    }

    await interaction.reply({
        content:
            "🔒 Ticket zostanie zamknięty za **5 sekund**."
    });

    await sendTicketLog(
        guild,

        `🔒 **ZAMKNIĘTO TICKET**\n` +
        `👤 Zamknął: ${interaction.user.tag}\n` +
        `📌 Kanał: ${channel.name}`
    );

    setTimeout(
        async () => {

            await channel.delete()
                .catch(() => {});

        },
        5000
    );
}

// ======================================================
// OBSŁUGA PRZYCISKÓW
// ======================================================

client.on(
    "interactionCreate",
    async interaction => {

        try {

            if (interaction.isChatInputCommand()) {
                if (interaction.commandName !== "ustaw-ticket") return;

                if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
                    return interaction.reply({
                        content: "❌ Tylko administrator może użyć tej komendy.",
                        ephemeral: true
                    });
                }

                await interaction.deferReply({ ephemeral: true });
                const created = await setupTicketPanel(interaction.guild);
                return interaction.editReply({
                    content: created
                        ? "✅ Panel ticketów został opublikowany na dostępnych kanałach 🎫・stwórz-ticket i 🧾・stwórz-ticket."
                        : "ℹ️ Panele ticketów już istnieją albo nie udało się ich opublikować. Sprawdź logi bota."
                });
            }

            if (!interaction.isButton()) return;

            if (
                interaction.customId.startsWith(
                    "ticket_"
                )
            ) {

                const id =
                    interaction.customId.replace(
                        "ticket_",
                        ""
                    );

                const ticketType =
                    TICKET_TYPES.find(
                        ticket =>
                            ticket.id === id
                    );

                if (!ticketType) {

                    return interaction.reply({
                        content:
                            "❌ Nie znaleziono tego rodzaju ticketu.",
                        ephemeral: true
                    });
                }

                await interaction.deferReply({ ephemeral: true });

                await createTicket(
                    interaction,
                    ticketType
                );

                return;
            }

            if (
                interaction.customId.startsWith("role_approve:") ||
                interaction.customId.startsWith("role_reject:")
            ) {
                const [action, roleKey] = interaction.customId.split(":");
                const roleNames = {
                    minister: "👑 Minister MSWiA",
                    wiceminister: "🏛️ Wiceminister MSWiA",
                    dyrektor: "⭐ Dyrektor"
                };
                const targetRoleName = roleNames[roleKey];
                const channel = interaction.channel;

                if (!targetRoleName || !channel?.name.startsWith("ticket-")) {
                    return interaction.reply({
                        content: "❌ Nieprawidłowy wniosek kadrowy.",
                        ephemeral: true
                    });
                }

                const member = await interaction.guild.members.fetch(interaction.user.id);
                const isDecisionMaker =
                    member.permissions.has(PermissionFlagsBits.Administrator) ||
                    ["👑 Minister MSWiA", "🏛️ Wiceminister MSWiA"].some(name => {
                        const role = getRole(interaction.guild, name);
                        return role && member.roles.cache.has(role.id);
                    });

                if (!isDecisionMaker) {
                    return interaction.reply({
                        content: "❌ Decyzję w sprawie stanowiska może podjąć Minister, Wiceminister lub Administrator.",
                        ephemeral: true
                    });
                }

                const ownerId = channel.topic?.replace("ticket:", "");
                if (!ownerId || !/^\d{17,20}$/.test(ownerId)) {
                    return interaction.reply({
                        content: "❌ Nie można ustalić autora wniosku.",
                        ephemeral: true
                    });
                }

                const applicant = await interaction.guild.members.fetch(ownerId).catch(() => null);
                if (!applicant) {
                    return interaction.reply({
                        content: "❌ Wnioskodawca opuścił serwer. Nie można nadać roli.",
                        ephemeral: true
                    });
                }

                // Po rozpatrzeniu wniosku blokujemy wyłącznie przyciski decyzji.
                // Przycisk „Zamknij ticket” pozostaje aktywny.
                const disabledRows = interaction.message.components.map(row =>
                    new ActionRowBuilder().addComponents(
                        row.components.map(component => {
                            const customId = component.customId || "";
                            const isDecisionButton =
                                customId.startsWith("role_approve:") ||
                                customId.startsWith("role_reject:");
                            return ButtonBuilder.from(component)
                                .setDisabled(isDecisionButton || component.disabled);
                        })
                    )
                );

                if (action === "role_approve") {
                    const hierarchyNames = [
                        "👑 Minister MSWiA",
                        "🏛️ Wiceminister MSWiA",
                        "⭐ Dyrektor"
                    ];
                    const hierarchyRoles = hierarchyNames
                        .map(name => getRole(interaction.guild, name))
                        .filter(Boolean);
                    const targetRole = getRole(interaction.guild, targetRoleName);

                    if (!targetRole) {
                        return interaction.reply({
                            content: `❌ Nie znaleziono roli ${targetRoleName} na serwerze.`,
                            ephemeral: true
                        });
                    }

                    await applicant.roles.remove(
                        hierarchyRoles.filter(role => role.id !== targetRole.id),
                        "Zatwierdzony wniosek kadrowy MSWiA"
                    );
                    await applicant.roles.add(
                        targetRole,
                        "Zatwierdzony wniosek kadrowy MSWiA"
                    );

                    await interaction.update({ components: disabledRows });
                    await channel.send(
                        `✅ **WNIOSEK ZATWIERDZONY**\n👤 Wnioskodawca: <@${ownerId}>\n🏛️ Nadane stanowisko: **${targetRoleName}**\n✍️ Decyzję podjął: ${interaction.user}`
                    );
                    await sendTicketLog(
                        interaction.guild,
                        `✅ **ZATWIERDZONO WNIOSEK KADROWY**\n👤 Wnioskodawca: <@${ownerId}>\n🏛️ Stanowisko: **${targetRoleName}**\n✍️ Decyzję podjął: ${interaction.user.tag}`
                    );
                } else {
                    await interaction.update({ components: disabledRows });
                    await channel.send(
                        `❌ **WNIOSEK ODRZUCONY**\n👤 Wnioskodawca: <@${ownerId}>\n🏛️ Wnioskowane stanowisko: **${targetRoleName}**\n✍️ Decyzję podjął: ${interaction.user}`
                    );
                    await sendTicketLog(
                        interaction.guild,
                        `❌ **ODRZUCONO WNIOSEK KADROWY**\n👤 Wnioskodawca: <@${ownerId}>\n🏛️ Stanowisko: **${targetRoleName}**\n✍️ Decyzję podjął: ${interaction.user.tag}`
                    );
                }
                return;
            }

            if (
                interaction.customId ===
                "close_ticket"
            ) {

                await closeTicket(
                    interaction
                );

                return;
            }

        } catch (error) {

            console.error(
                "❌ Błąd przycisku:",
                error
            );

            if (interaction.deferred) {
                await interaction.editReply({
                    content: "❌ Wystąpił błąd. Spróbuj ponownie."
                }).catch(() => {});
            } else if (!interaction.replied) {
                await interaction.reply({
                    content:
                        "❌ Wystąpił błąd. Spróbuj ponownie.",
                    ephemeral: true
                }).catch(() => {});
            }
        }
    }
);

// ======================================================
// AUTOMATYCZNA ROLA OBYWATEL
// ======================================================

client.on(
    "guildMemberAdd",
    async member => {

        try {

            const citizenRole =
                member.guild.roles.cache.find(
                    role =>
                        role.name ===
                        "👤 Obywatel"
                );

            if (!citizenRole) {

                console.log(
                    "❌ Nie znaleziono roli 👤 Obywatel."
                );

                return;
            }

            await member.roles.add(
                citizenRole,
                "Automatyczna rola po dołączeniu na serwer MSWiA"
            );

            console.log(
                `👤 Nadano Obywatel: ${member.user.tag}`
            );

            const logChannel =
                member.guild.channels.cache.find(
                    channel =>
                        channel.type ===
                            ChannelType.GuildText &&
                        normalizeChannelName(
                            channel.name
                        ) ===
                            "logiuzytkownikow"
                );

            if (logChannel) {

                await logChannel.send(
                    `👤 ${member} dołączył na serwer i otrzymał rolę **👤 Obywatel**.`
                ).catch(() => {});
            }

        } catch (error) {

            console.error(
                "❌ Błąd nadawania Obywatel:",
                error.message
            );
        }
    }
);

// ======================================================
// START
// ======================================================

client.once(
    "ready",
    async () => {

        console.log("");
        console.log(
            "=========================================="
        );

        console.log(
            "🇵🇱 MSWiA DISCORD BOT"
        );

        console.log(
            "=========================================="
        );

        console.log(
            `🤖 Zalogowano jako: ${client.user.tag}`
        );

        try {

            const guild =
                await client.guilds.fetch(
                    GUILD_ID
                );

            if (!guild) {

                console.error(
                    "❌ Nie znaleziono serwera."
                );

                return;
            }

            await guild.roles.fetch();
            await guild.channels.fetch();

            try {
                const ticketCommand = {
                    name: "ustaw-ticket",
                    description: "Opublikuj panel tworzenia ticketów na kanale ticketów."
                };
                const registeredCommands = await guild.commands.fetch();
                const existingTicketCommand = registeredCommands.find(
                    command => command.name === ticketCommand.name
                );
                if (existingTicketCommand) {
                    await existingTicketCommand.edit(ticketCommand);
                } else {
                    await guild.commands.create(ticketCommand);
                }

                console.log("✅ Zarejestrowano komendę /ustaw-ticket.");
            } catch (error) {
                console.error("❌ Nie udało się zarejestrować /ustaw-ticket:", error);
            }

            console.log(
                `🏛️ Serwer: ${guild.name}`
            );

            // 1. ROLE
            await createRoles(
                guild
            );

            await guild.roles.fetch();

            // 2. KANAŁY
            await createStructure(
                guild
            );

            await guild.channels.fetch();

            // 3. NAJWAŻNIEJSZE
            // USTAWIENIE WIDOCZNOŚCI
            await applyChannelPermissions(
                guild
            );

            // 4. PANEL TICKETÓW
            await setupTicketPanel(
                guild
            );

            // 5. SYSTEM DECYZJI KADROWYCH I DOKUMENTÓW
            await setupFeatures(guild);

            client.user.setActivity(
                "MSWiA 🇵🇱"
            );

            console.log("");
            console.log(
                "=========================================="
            );

            console.log(
                "✅ MSWiA GOTOWE"
            );

            console.log(
                "🎫 SYSTEM TICKETÓW: AKTYWNY"
            );

            console.log(
                "👤 AUTO ROLA OBYWATEL: AKTYWNA"
            );

            console.log(
                "🔐 SYSTEM WIDOCZNOŚCI: AKTYWNY"
            );

            console.log(
                "=========================================="
            );

        } catch (error) {

            console.error(
                "❌ Błąd uruchamiania:",
                error
            );
        }
    }
);

// ======================================================
// LOGOWANIE
// ======================================================

client.login(TOKEN);
