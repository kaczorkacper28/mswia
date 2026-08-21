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
// NAZWY RÓL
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
// TYPY TICKETÓW
// ======================================================

const TICKET_TYPES = [
    {
        id: "pomoc",
        label: "Pomoc ogólna",
        emoji: "📨",
        color: ButtonStyle.Danger
    },
    {
        id: "rekrutacja",
        label: "Rekrutacja MSWiA",
        emoji: "📨",
        color: ButtonStyle.Success
    },
    {
        id: "podanie",
        label: "Podanie do służby",
        emoji: "📨",
        color: ButtonStyle.Success
    },
    {
        id: "urlop",
        label: "Urlop / Nieobecność",
        emoji: "📨",
        color: ButtonStyle.Success
    },
    {
        id: "zwolnienie",
        label: "Zwolnienie ze służby",
        emoji: "📨",
        color: ButtonStyle.Success
    },
    {
        id: "skarga_funkcjonariusz",
        label: "Skarga na funkcjonariusza",
        emoji: "📨",
        color: ButtonStyle.Primary
    },
    {
        id: "skarga_obywatel",
        label: "Skarga na obywatela",
        emoji: "📨",
        color: ButtonStyle.Primary
    },
    {
        id: "policja",
        label: "Sprawa Policji",
        emoji: "📨",
        color: ButtonStyle.Primary
    },
    {
        id: "psp",
        label: "Sprawa PSP",
        emoji: "📨",
        color: ButtonStyle.Primary
    },
    {
        id: "prm",
        label: "Sprawa PRM",
        emoji: "📨",
        color: ButtonStyle.Primary
    },
    {
        id: "gddkia",
        label: "Sprawa GDDKiA",
        emoji: "📨",
        color: ButtonStyle.Primary
    },
    {
        id: "sw",
        label: "Sprawa Służby Więziennej",
        emoji: "📨",
        color: ButtonStyle.Primary
    },
    {
        id: "sg",
        label: "Sprawa Straży Granicznej",
        emoji: "📨",
        color: ButtonStyle.Primary
    },
    {
        id: "awb",
        label: "Sprawa AWB",
        emoji: "📨",
        color: ButtonStyle.Primary
    },
    {
        id: "sord",
        label: "Sprawa SORD",
        emoji: "📨",
        color: ButtonStyle.Primary
    },
    {
        id: "pochwala",
        label: "Pochwała / Odznaczenie",
        emoji: "📨",
        color: ButtonStyle.Success
    },
    {
        id: "pilna",
        label: "Pilna interwencja",
        emoji: "📨",
        color: ButtonStyle.Danger
    },
    {
        id: "kierownictwo",
        label: "Kontakt z Kierownictwem",
        emoji: "📨",
        color: ButtonStyle.Secondary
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
// TWORZENIE RÓL
// ======================================================

async function createRoles(guild) {
    console.log("🔄 Sprawdzanie ról...");

    for (const roleName of ROLES) {
        if (guild.roles.cache.some(role => role.name === roleName)) {
            continue;
        }

        try {
            await guild.roles.create({
                name: roleName,
                reason: "Konfiguracja serwera MSWiA"
            });

            console.log(`✅ Utworzono rolę: ${roleName}`);
        } catch (error) {
            console.error(`❌ Rola ${roleName}: ${error.message}`);
        }
    }
}

// ======================================================
// TWORZENIE KANAŁÓW
// ======================================================

async function createStructure(guild) {
    console.log("🔄 Tworzenie kanałów...");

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

    for (const channelName of VOICE_CHANNELS) {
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
        console.log("❌ Brak kanału 🎫・stwórz-ticket");
        return;
    }

    const messages = await channel.messages.fetch({
        limit: 50
    }).catch(() => null);

    if (messages) {
        const existingPanel = messages.find(
            message =>
                message.author.id === client.user.id &&
                message.embeds.length > 0 &&
                message.components.length > 0
        );

        if (existingPanel) {
            console.log("⏭️ Panel ticketów już istnieje.");
            return;
        }
    }

    const embed = new EmbedBuilder()
        .setTitle("🇵🇱 MSWiA • SYSTEM TICKETÓW")
        .setDescription(
            "Witaj w centrum obsługi **MSWiA**.\n\n" +
            "Wybierz poniżej odpowiednią kategorię sprawy.\n\n" +
            "**Zasady:**\n" +
            "• Wybierz właściwy rodzaj ticketu.\n" +
            "• Nie twórz kilku ticketów w tej samej sprawie.\n" +
            "• Opisz dokładnie swoją sprawę.\n" +
            "• W razie potrzeby dołącz dowody lub screeny.\n\n" +
            "🔒 Po zakończeniu sprawy ticket zostanie zamknięty przez obsługę."
        )
        .setColor(0x123B6D)
        .setFooter({
            text: "MSWiA • System Ticketów"
        });

    // Discord pozwala maksymalnie 5 przycisków w jednym wierszu.
    const rows = [];

    for (let i = 0; i < TICKET_TYPES.length; i += 5) {
        const row = new ActionRowBuilder();

        for (const ticket of TICKET_TYPES.slice(i, i + 5)) {
            row.addComponents(
                new ButtonBuilder()
                    .setCustomId(`ticket_${ticket.id}`)
                    .setLabel(ticket.label)
                    .setEmoji(ticket.emoji)
                    .setStyle(ticket.color)
            );
        }

        rows.push(row);
    }

    await channel.send({
        embeds: [embed],
        components: rows
    });

    console.log("✅ Panel MSWiA został wysłany.");
}

// ======================================================
// TWORZENIE TICKETU
// ======================================================

async function createTicket(interaction, ticketType) {
    const guild = interaction.guild;
    const user = interaction.user;

    const category = guild.channels.cache.find(
        channel =>
            channel.type === ChannelType.GuildCategory &&
            channel.name === "🎫 TICKETY"
    );

    if (!category) {
        return interaction.reply({
            content: "❌ Nie znaleziono kategorii ticketów.",
            ephemeral: true
        });
    }

    const existing = guild.channels.cache.find(
        channel =>
            channel.type === ChannelType.GuildText &&
            channel.parentId === category.id &&
            channel.topic === `ticket:${user.id}`
    );

    if (existing) {
        return interaction.reply({
            content: `❌ Masz już otwarty ticket: ${existing}`,
            ephemeral: true
        });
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

    const safeUsername = user.username
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "")
        .slice(0, 18) || "uzytkownik";

    const ticketChannel = await guild.channels.create({
        name: `ticket-${safeUsername}`,
        type: ChannelType.GuildText,
        parent: category.id,
        topic: `ticket:${user.id}`,
        permissionOverwrites
    });

    const embed = new EmbedBuilder()
        .setTitle(`🎫 ${ticketType.label}`)
        .setDescription(
            `Witaj ${user}!\n\n` +
            `**Kategoria:** ${ticketType.label}\n\n` +
            "Opisz dokładnie swoją sprawę. " +
            "Obsługa MSWiA odpowie tutaj tak szybko, jak będzie to możliwe.\n\n" +
            "📎 Możesz przesłać screeny lub inne dowody.\n\n" +
            "🔒 Po zakończeniu sprawy użyj przycisku **Zamknij ticket**."
        )
        .setColor(0x123B6D)
        .setFooter({
            text: "MSWiA • Centrum Obsługi"
        });

    const closeButton = new ButtonBuilder()
        .setCustomId("close_ticket")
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
        content: `✅ Utworzono ticket: ${ticketChannel}`,
        ephemeral: true
    });

    await sendLog(
        guild,
        `🎫 **NOWY TICKET**\n` +
        `👤 Użytkownik: ${user.tag}\n` +
        `📂 Typ: ${ticketType.label}\n` +
        `📌 Kanał: ${ticketChannel}`
    );
}

// ======================================================
// LOGI
// ======================================================

async function sendLog(guild, content) {
    const logChannel = guild.channels.cache.find(
        channel =>
            channel.type === ChannelType.GuildText &&
            channel.name === "🎫・logi-ticketów"
    );

    if (!logChannel) return;

    await logChannel.send({
        content
    }).catch(() => {});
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
        return interaction.reply({
            content: "❌ To nie jest kanał ticketu.",
            ephemeral: true
        });
    }

    const guild = interaction.guild;

    const member = await guild.members.fetch(interaction.user.id);

    const isAdmin = member.permissions.has(
        PermissionFlagsBits.Administrator
    );

    const adminRole = guild.roles.cache.find(
        role => role.name === "🔧 Administrator"
    );

    const moderatorRole = guild.roles.cache.find(
        role => role.name === "🛠️ Moderator"
    );

    const isStaff =
        isAdmin ||
        (adminRole && member.roles.cache.has(adminRole.id)) ||
        (moderatorRole && member.roles.cache.has(moderatorRole.id));

    // Właściciel ticketu może poprosić o zamknięcie,
    // ale obsługa może zamknąć od razu.
    const ticketOwnerId = channel.topic?.replace("ticket:", "");

    if (!isStaff && interaction.user.id !== ticketOwnerId) {
        return interaction.reply({
            content: "❌ Nie masz dostępu do zamknięcia tego ticketu.",
            ephemeral: true
        });
    }

    await interaction.reply({
        content: "🔒 Ticket zostanie zamknięty za **5 sekund**."
    });

    await sendLog(
        guild,
        `🔒 **ZAMKNIĘTO TICKET**\n` +
        `👤 Zamknął: ${interaction.user.tag}\n` +
        `📌 Kanał: ${channel.name}`
    );

    setTimeout(async () => {
        await channel.delete().catch(() => {});
    }, 5000);
}

// ======================================================
// OBSŁUGA PRZYCISKÓW
// ======================================================

client.on("interactionCreate", async interaction => {
    if (!interaction.isButton()) return;

    try {
        // -----------------------------
        // TWORZENIE TICKETU
        // -----------------------------

        if (interaction.customId.startsWith("ticket_")) {
            const id = interaction.customId.replace("ticket_", "");

            const ticketType = TICKET_TYPES.find(
                ticket => ticket.id === id
            );

            if (!ticketType) {
                return interaction.reply({
                    content: "❌ Nie znaleziono tego rodzaju ticketu.",
                    ephemeral: true
                });
            }

            await createTicket(interaction, ticketType);
            return;
        }

        // -----------------------------
        // ZAMKNIĘCIE
        // -----------------------------

        if (interaction.customId === "close_ticket") {
            await closeTicket(interaction);
            return;
        }

    } catch (error) {
        console.error("❌ Błąd przycisku:", error);

        if (!interaction.replied && !interaction.deferred) {
            await interaction.reply({
                content: "❌ Wystąpił błąd. Spróbuj ponownie.",
                ephemeral: true
            }).catch(() => {});
        }
    }
});

// ======================================================
// AUTOMATYCZNA ROLA OBYWATEL
// ======================================================

client.on("guildMemberAdd", async member => {
    try {
        const citizenRole = member.guild.roles.cache.find(
            role => role.name === "👤 Obywatel"
        );

        if (!citizenRole) {
            console.log("❌ Nie znaleziono roli 👤 Obywatel.");
            return;
        }

        await member.roles.add(
            citizenRole,
            "Automatyczna rola po dołączeniu na serwer MSWiA"
        );

        console.log(
            `👤 Nadano rolę Obywatel użytkownikowi ${member.user.tag}`
        );

        const logChannel = member.guild.channels.cache.find(
            channel =>
                channel.type === ChannelType.GuildText &&
                channel.name === "👥・logi-użytkowników"
        );

        if (logChannel) {
            await logChannel.send(
                `👤 ${member} dołączył na serwer i otrzymał rolę **👤 Obywatel**.`
            ).catch(() => {});
        }

    } catch (error) {
        console.error(
            "❌ Błąd nadawania roli Obywatel:",
            error.message
        );
    }
});

// ======================================================
// START BOTA
// ======================================================

client.once("ready", async () => {
    console.log("");
    console.log("==========================================");
    console.log("🇵🇱 MSWiA DISCORD BOT");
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

        await setupTicketPanel(guild);

        client.user.setActivity("MSWiA 🇵🇱");

        console.log("");
        console.log("==========================================");
        console.log("✅ MSWiA GOTOWE");
        console.log("🎫 SYSTEM TICKETÓW: AKTYWNY");
        console.log("👤 AUTO ROLA OBYWATEL: AKTYWNA");
        console.log("==========================================");

    } catch (error) {
        console.error("❌ Błąd uruchamiania:", error);
    }
});

// ======================================================
// LOGOWANIE
// ======================================================

client.login(TOKEN);
