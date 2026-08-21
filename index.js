const {
    Client,
    GatewayIntentBits,
    ChannelType,
    PermissionFlagsBits,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    REST,
    Routes
} = require("discord.js");

require("dotenv").config();

// ======================================================
// KONFIGURACJA
// ======================================================

const TOKEN = process.env.TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;
const GUILD_ID = process.env.GUILD_ID;

if (!TOKEN || !CLIENT_ID || !GUILD_ID) {
    console.error("❌ Brakuje TOKEN, CLIENT_ID lub GUILD_ID w Variables/Environment.");
    process.exit(1);
}

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

// ======================================================
// ROLE
// ======================================================

const ROLES = [
    {
        name: "👑 Minister MSWiA",
        color: 0x8B0000
    },
    {
        name: "🏛️ Wiceminister",
        color: 0xA52A2A
    },
    {
        name: "⭐ Dyrektor",
        color: 0xFFD700
    },
    {
        name: "🛡️ Kierownictwo",
        color: 0x1E90FF
    },
    {
        name: "👮 Funkcjonariusz",
        color: 0x4169E1
    },
    {
        name: "🆕 Rekrut",
        color: 0x808080
    },
    {
        name: "👤 Obywatel",
        color: 0x2F3136
    },
    {
        name: "🔧 Administrator",
        color: 0xFF0000
    },
    {
        name: "🛠️ Moderator",
        color: 0x00AAFF
    },
    {
        name: "🤖 Bot",
        color: 0x5865F2
    }
];

// ======================================================
// KANAŁY
// ======================================================

const CATEGORIES = [
    {
        name: "📌 INFORMACJE",
        channels: [
            "📢・ogłoszenia",
            "📜・regulamin",
            "📖・informacje",
            "❓・pomoc"
        ]
    },
    {
        name: "🏛️ MSWiA",
        channels: [
            "📢・komunikaty",
            "📋・zarządzenia",
            "📁・dokumenty",
            "📝・wnioski"
        ]
    },
    {
        name: "👮 SŁUŻBY",
        channels: [
            "👮・policja",
            "🚒・straż-pożarna",
            "🛡️・straż-graniczna",
            "⛓️・służba-więzienna"
        ]
    },
    {
        name: "🎫 TICKETY",
        channels: [
            "🎫・stwórz-ticket",
            "🔒・archiwum-ticketów"
        ]
    },
    {
        name: "📝 LOGI",
        channels: [
            "📋・logi-serwera",
            "🎫・logi-ticketów"
        ]
    }
];

const VOICE_CHANNELS = [
    "🔊・Poczekalnia",
    "🏛️・MSWiA",
    "👮・Służbowy"
];

// ======================================================
// KOMENDY
// ======================================================

const commands = [
    {
        name: "mswia",
        description: "Wyświetla informacje o MSWiA."
    },
    {
        name: "ustaw-ticket",
        description: "Tworzy panel ticketów.",
        default_member_permissions: PermissionFlagsBits.ManageGuild.toString()
    }
];

// ======================================================
// REJESTRACJA KOMEND
// ======================================================

async function registerCommands() {
    const rest = new REST({ version: "10" }).setToken(TOKEN);

    try {
        console.log("🔄 Rejestrowanie komend...");

        await rest.put(
            Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
            {
                body: commands
            }
        );

        console.log("✅ Komendy zostały zarejestrowane.");
    } catch (error) {
        console.error("❌ Błąd rejestracji komend:", error);
    }
}

// ======================================================
// TWORZENIE RÓL
// ======================================================

async function createRoles(guild) {
    console.log("🔄 Sprawdzanie ról...");

    for (const roleData of ROLES) {
        let role = guild.roles.cache.find(
            r => r.name === roleData.name
        );

        if (!role) {
            try {
                role = await guild.roles.create({
                    name: roleData.name,
                    color: roleData.color,
                    reason: "Automatyczne tworzenie struktury MSWiA"
                });

                console.log(`✅ Utworzono rolę: ${role.name}`);
            } catch (error) {
                console.error(
                    `❌ Nie udało się utworzyć roli ${roleData.name}:`,
                    error.message
                );
            }
        }
    }
}

// ======================================================
// TWORZENIE KANAŁÓW
// ======================================================

async function createChannels(guild) {
    console.log("🔄 Sprawdzanie kategorii i kanałów...");

    for (const categoryData of CATEGORIES) {

        let category = guild.channels.cache.find(
            channel =>
                channel.type === ChannelType.GuildCategory &&
                channel.name === categoryData.name
        );

        if (!category) {
            try {
                category = await guild.channels.create({
                    name: categoryData.name,
                    type: ChannelType.GuildCategory
                });

                console.log(`✅ Utworzono kategorię: ${category.name}`);
            } catch (error) {
                console.error(
                    `❌ Błąd kategorii ${categoryData.name}:`,
                    error.message
                );

                continue;
            }
        }

        for (const channelName of categoryData.channels) {

            const exists = guild.channels.cache.find(
                channel =>
                    channel.type === ChannelType.GuildText &&
                    channel.name === channelName &&
                    channel.parentId === category.id
            );

            if (!exists) {
                try {
                    await guild.channels.create({
                        name: channelName,
                        type: ChannelType.GuildText,
                        parent: category.id
                    });

                    console.log(`   ✅ ${channelName}`);
                } catch (error) {
                    console.error(
                        `   ❌ Nie udało się utworzyć ${channelName}:`,
                        error.message
                    );
                }
            }
        }
    }

    // KANAŁY GŁOSOWE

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

        console.log("✅ Utworzono kategorię głosową.");
    }

    for (const channelName of VOICE_CHANNELS) {

        const exists = guild.channels.cache.find(
            channel =>
                channel.type === ChannelType.GuildVoice &&
                channel.name === channelName &&
                channel.parentId === voiceCategory.id
        );

        if (!exists) {
            await guild.channels.create({
                name: channelName,
                type: ChannelType.GuildVoice,
                parent: voiceCategory.id
            });

            console.log(`   🔊 ${channelName}`);
        }
    }
}

// ======================================================
// PANEL TICKETÓW
// ======================================================

async function createTicketPanel(guild) {
    const channel = guild.channels.cache.find(
        c => c.name === "🎫・stwórz-ticket"
    );

    if (!channel) return;

    const existingMessages = await channel.messages.fetch({
        limit: 20
    });

    const alreadyExists = existingMessages.some(
        message =>
            message.author.id === client.user.id &&
            message.components.length > 0
    );

    if (alreadyExists) return;

    const embed = new EmbedBuilder()
        .setTitle("🎫 Centrum zgłoszeń MSWiA")
        .setDescription(
            "Potrzebujesz pomocy lub chcesz skontaktować się z administracją?\n\n" +
            "Kliknij przycisk poniżej, aby utworzyć prywatny ticket."
        )
        .setColor(0x1E90FF)
        .setFooter({
            text: "MSWiA • Centrum zgłoszeń"
        });

    const button = new ButtonBuilder()
        .setCustomId("create_ticket")
        .setLabel("Utwórz ticket")
        .setEmoji("🎫")
        .setStyle(ButtonStyle.Primary);

    const row = new ActionRowBuilder()
        .addComponents(button);

    await channel.send({
        embeds: [embed],
        components: [row]
    });

    console.log("✅ Utworzono panel ticketów.");
}

// ======================================================
// LOGI
// ======================================================

async function sendLog(guild, message) {
    const channel = guild.channels.cache.find(
        c => c.name === "📋・logi-serwera"
    );

    if (!channel) return;

    await channel.send({
        content: message
    }).catch(() => {});
}

// ======================================================
// GOTOWOŚĆ BOTA
// ======================================================

client.once("ready", async () => {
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

        console.log(`🏛️ Serwer: ${guild.name}`);

        await createRoles(guild);
        await createChannels(guild);
        await createTicketPanel(guild);
        await registerCommands();

        client.user.setActivity("MSWiA 🇵🇱", {
            type: 3
        });

        console.log("==========================================");
        console.log("✅ MSWiA zostało skonfigurowane.");
        console.log("==========================================");

    } catch (error) {
        console.error("❌ Wystąpił błąd:", error);
    }
});

// ======================================================
// INTERAKCJE
// ======================================================

client.on("interactionCreate", async interaction => {

    // ==================================================
    // KOMENDY
    // ==================================================

    if (interaction.isChatInputCommand()) {

        if (interaction.commandName === "mswia") {

            const embed = new EmbedBuilder()
                .setTitle("🇵🇱 Ministerstwo Spraw Wewnętrznych i Administracji")
                .setDescription(
                    "Witamy na oficjalnym serwerze MSWiA.\n\n" +
                    "🏛️ Ministerstwo Spraw Wewnętrznych i Administracji\n" +
                    "👮 Służby podległe\n" +
                    "📢 Komunikaty i informacje\n" +
                    "🎫 Centrum zgłoszeń"
                )
                .setColor(0x1E90FF)
                .setFooter({
                    text: "MSWiA • System informacyjny"
                });

            await interaction.reply({
                embeds: [embed]
            });

            return;
        }

        if (interaction.commandName === "ustaw-ticket") {

            await interaction.reply({
                content: "✅ Panel ticketów zostanie ustawiony.",
                ephemeral: true
            });

            await createTicketPanel(interaction.guild);

            return;
        }
    }

    // ==================================================
    // PRZYCISK TICKETU
    // ==================================================

    if (
        interaction.isButton() &&
        interaction.customId === "create_ticket"
    ) {

        const guild = interaction.guild;
        const member = interaction.member;

        const existingTicket = guild.channels.cache.find(
            channel =>
                channel.name === `ticket-${member.user.username.toLowerCase()}` &&
                channel.type === ChannelType.GuildText
        );

        if (existingTicket) {
            await interaction.reply({
                content: `❌ Masz już otwarty ticket: ${existingTicket}`,
                ephemeral: true
            });

            return;
        }

        const category = guild.channels.cache.find(
            channel =>
                channel.name === "🎫 TICKETY" &&
                channel.type === ChannelType.GuildCategory
        );

        const channel = await guild.channels.create({
            name: `ticket-${member.user.username}`.toLowerCase(),
            type: ChannelType.GuildText,
            parent: category ? category.id : null,
            permissionOverwrites: [
                {
                    id: guild.roles.everyone.id,
                    deny: [
                        PermissionFlagsBits.ViewChannel
                    ]
                },
                {
                    id: member.id,
                    allow: [
                        PermissionFlagsBits.ViewChannel,
                        PermissionFlagsBits.SendMessages,
                        PermissionFlagsBits.ReadMessageHistory
                    ]
                }
            ]
        });

        const embed = new EmbedBuilder()
            .setTitle("🎫 Ticket MSWiA")
            .setDescription(
                `Witaj ${member}!\n\n` +
                "Opisz dokładnie swoją sprawę.\n" +
                "Administracja odpowie tak szybko, jak będzie to możliwe."
            )
            .setColor(0x1E90FF);

        const closeButton = new ButtonBuilder()
            .setCustomId("close_ticket")
            .setLabel("Zamknij ticket")
            .setEmoji("🔒")
            .setStyle(ButtonStyle.Danger);

        const row = new ActionRowBuilder()
            .addComponents(closeButton);

        await channel.send({
            content: `${member}`,
            embeds: [embed],
            components: [row]
        });

        await interaction.reply({
            content: `✅ Ticket został utworzony: ${channel}`,
            ephemeral: true
        });

        await sendLog(
            guild,
            `🎫 **Utworzono ticket**\n👤 Użytkownik: ${member.user.tag}\n📁 Kanał: ${channel}`
        );

        return;
    }

    // ==================================================
    // ZAMKNIĘCIE TICKETU
    // ==================================================

    if (
        interaction.isButton() &&
        interaction.customId === "close_ticket"
    ) {

        const channel = interaction.channel;
        const guild = interaction.guild;

        await interaction.reply({
            content: "🔒 Ticket zostanie zamknięty za 5 sekund."
        });

        await sendLog(
            guild,
            `🔒 **Zamknięto ticket**\n👤 Zamknął: ${interaction.user.tag}\n📁 Kanał: ${channel.name}`
        );

        setTimeout(async () => {
            await channel.delete().catch(() => {});
        }, 5000);

        return;
    }
});

// ======================================================
// LOGOWANIE WIADOMOŚCI
// ======================================================

client.on("messageDelete", async message => {

    if (!message.guild) return;

    await sendLog(
        message.guild,
        `🗑️ **Usunięto wiadomość**\n` +
        `👤 Autor: ${message.author?.tag || "Nieznany"}\n` +
        `📁 Kanał: ${message.channel}`
    );
});

// ======================================================
// DOŁĄCZENIE CZŁONKA
// ======================================================

client.on("guildMemberAdd", async member => {

    const role = member.guild.roles.cache.find(
        r => r.name === "👤 Obywatel"
    );

    if (role) {
        await member.roles.add(role).catch(() => {});
    }

    await sendLog(
        member.guild,
        `📥 **Nowy użytkownik**\n👤 ${member.user.tag}`
    );
});

// ======================================================
// OPUSZCZENIE SERWERA
// ======================================================

client.on("guildMemberRemove", async member => {

    await sendLog(
        member.guild,
        `📤 **Użytkownik opuścił serwer**\n👤 ${member.user.tag}`
    );
});

// ======================================================
// LOGOWANIE
// ======================================================

client.login(TOKEN);
