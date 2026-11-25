const {
    ChannelType,
    PermissionFlagsBits,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    AttachmentBuilder
} = require("discord.js");
const PDFDocument = require("pdfkit");
const { PassThrough } = require("stream");

const SOURCE_ROLE = "👑 Minister MSWiA";
const TARGET_ROLE = "⭐ Dyrektor";
const LEADERSHIP_ROLES = [
    "👑 Minister MSWiA",
    "🏛️ Wiceminister MSWiA",
    "🔧 Administrator"
];

function norm(value) {
    return value.toLowerCase().normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
}

function roleByName(guild, name) {
    return guild.roles.cache.find(role => role.name === name);
}

function hasLeadership(member) {
    return member.permissions.has(PermissionFlagsBits.Administrator) ||
        member.roles.cache.some(role => LEADERSHIP_ROLES.includes(role.name));
}

function field(customId, label, style = TextInputStyle.Short, required = true) {
    return new TextInputBuilder().setCustomId(customId).setLabel(label)
        .setStyle(style).setRequired(required).setMaxLength(style === TextInputStyle.Paragraph ? 1000 : 100);
}

function makeModal(id, title, inputs) {
    const modal = new ModalBuilder().setCustomId(id).setTitle(title);
    for (const input of inputs) {
        modal.addComponents(new ActionRowBuilder().addComponents(input));
    }
    return modal;
}

async function makePdf(title, rows, number) {
    const doc = new PDFDocument({ size: "A4", margin: 52, info: { Title: title, Author: "MSWiA RP" } });
    const stream = new PassThrough();
    const chunks = [];
    doc.pipe(stream);
    stream.on("data", chunk => chunks.push(chunk));
    const done = new Promise((resolve, reject) => {
        stream.on("end", () => resolve(Buffer.concat(chunks)));
        stream.on("error", reject);
        doc.on("error", reject);
    });
    doc.fontSize(17).text("MSWiA • DOKUMENT RP", { align: "center" });
    doc.moveDown(0.5).fontSize(19).text(title, { align: "center" });
    doc.moveDown().fontSize(10).fillColor("#555").text("WZÓR SYMULACYJNY — dokument nie jest dokumentem urzędowym ani księgowym.", { align: "center" });
    doc.moveDown().fillColor("#000").fontSize(11).text("Numer: " + number);
    doc.text("Data wystawienia: " + new Date().toLocaleDateString("pl-PL"));
    doc.moveDown();
    for (const [label, value] of rows) {
        doc.font("Helvetica-Bold").text(label + ": ", { continued: true });
        doc.font("Helvetica").text(String(value || "—"));
        doc.moveDown(0.35);
    }
    doc.moveDown(2).fontSize(9).fillColor("#666").text("MSWiA RP • Dokument wygenerowany automatycznie przez system Discord.");
    doc.end();
    return done;
}

async function setupFeatures(guild) {
    const panelChannel = guild.channels.cache.find(ch =>
        ch.type === ChannelType.GuildText && norm(ch.name).includes("stworz") && norm(ch.name).includes("ticket")
    );
    if (!panelChannel) {
        console.log("⚠️ Nie znaleziono kanału panelu ticketów — pominięto panel dokumentów.");
        return;
    }
    const recent = await panelChannel.messages.fetch({ limit: 100 }).catch(() => null);
    if (recent && recent.some(m => m.author.id === guild.client.user.id &&
        m.embeds.some(e => e.title === "🇵🇱 MSWiA • KADRY I DOKUMENTY"))) {
        await setupEmployeePanel(guild, panelChannel);
        return;
    }

    const embed = new EmbedBuilder()
        .setTitle("🇵🇱 MSWiA • KADRY I DOKUMENTY")
        .setDescription(
            "**Wybierz potrzebną sprawę:**\n\n" +
            "👔 Wniosek o zmianę stanowiska: Minister MSWiA → Dyrektor MSWiA.\n" +
            "📄 Umowa RP, 🧾 faktura RP lub 🧾 paragon RP — system przygotuje plik PDF.\n\n" +
            "Wszystkie dokumenty finansowe i kadrowe w tym panelu są wyłącznie symulacją na potrzeby serwera RP."
        )
        .setColor(0x123B6D)
        .setFooter({ text: "MSWiA RP • Kadry i dokumenty" });

    const row1 = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId("mswia:promotion:request").setLabel("Wniosek o zmianę stanowiska").setEmoji("👔").setStyle(ButtonStyle.Primary)
    );
    const row2 = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId("mswia:doc:contract").setLabel("Umowa RP").setEmoji("📄").setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId("mswia:doc:invoice").setLabel("Faktura RP").setEmoji("🧾").setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId("mswia:doc:receipt").setLabel("Paragon RP").setEmoji("🧾").setStyle(ButtonStyle.Secondary)
    );
    await panelChannel.send({ embeds: [embed], components: [row1, row2] });
    await setupEmployeePanel(guild, panelChannel);
    console.log("✅ Panel kadr i dokumentów MSWiA wysłany.");
}

async function createPromotionTicket(interaction) {
    const guild = interaction.guild;
    const member = await guild.members.fetch(interaction.user.id);
    const source = roleByName(guild, SOURCE_ROLE);
    if (!source || !member.roles.cache.has(source.id)) {
        return interaction.reply({ content: "❌ Wniosek jest dostępny wyłącznie dla osoby posiadającej rolę Minister MSWiA.", ephemeral: true });
    }
    const category = guild.channels.cache.find(ch =>
        ch.type === ChannelType.GuildCategory && norm(ch.name) === "tickety"
    );
    if (!category) return interaction.reply({ content: "❌ Nie znaleziono kategorii ticketów.", ephemeral: true });

    const existing = guild.channels.cache.find(ch => ch.type === ChannelType.GuildText &&
        ch.parentId === category.id && ch.topic === "mswia:promotion:" + interaction.user.id);
    if (existing) return interaction.reply({ content: "Masz już otwarty wniosek: " + existing, ephemeral: true });

    await interaction.showModal(makeModal("mswia:promotion:submit", "Wniosek o zmianę stanowiska", [
        field("reason", "Uzasadnienie wniosku", TextInputStyle.Paragraph)
    ]));
}

async function submitPromotion(interaction) {
    const guild = interaction.guild;
    const member = await guild.members.fetch(interaction.user.id);
    const source = roleByName(guild, SOURCE_ROLE);
    if (!source || !member.roles.cache.has(source.id)) {
        return interaction.reply({ content: "❌ Nie masz już wymaganej roli Minister MSWiA.", ephemeral: true });
    }
    const category = guild.channels.cache.find(ch => ch.type === ChannelType.GuildCategory && norm(ch.name) === "tickety");
    if (!category) return interaction.reply({ content: "❌ Brak kategorii ticketów.", ephemeral: true });

    const overwrites = [
        { id: guild.roles.everyone.id, deny: [PermissionFlagsBits.ViewChannel] },
        { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.AttachFiles] }
    ];
    for (const name of [...LEADERSHIP_ROLES, "🛠️ Moderator"]) {
        const role = roleByName(guild, name);
        if (role) overwrites.push({ id: role.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.AttachFiles] });
    }
    const channel = await guild.channels.create({
        name: "wniosek-dyrektor-" + interaction.user.username.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 15),
        type: ChannelType.GuildText,
        parent: category.id,
        topic: "mswia:promotion:" + interaction.user.id,
        permissionOverwrites: overwrites
    });
    const embed = new EmbedBuilder().setTitle("👔 WNIOSEK O ZMIANĘ STANOWISKA")
        .setDescription("**Wnioskodawca:** " + interaction.user + "\n**Stanowisko obecne:** " + SOURCE_ROLE +
            "\n**Stanowisko wnioskowane:** " + TARGET_ROLE + "\n\n**Uzasadnienie:**\n" +
            interaction.fields.getTextInputValue("reason") +
            "\n\nDecyzję podejmuje uprawniony członek kierownictwa. Wnioskodawca nie może zatwierdzić własnego wniosku.")
        .setColor(0x123B6D).setFooter({ text: "MSWiA RP • Wniosek kadrowy" });
    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId("mswia:promotion:approve").setLabel("Potwierdź zmianę").setEmoji("✅").setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId("mswia:promotion:reject").setLabel("Odrzuć wniosek").setEmoji("❌").setStyle(ButtonStyle.Danger)
    );
    await channel.send({ content: interaction.user.toString(), embeds: [embed], components: [row] });
    await interaction.reply({ content: "✅ Utworzono wniosek: " + channel, ephemeral: true });
}

async function decidePromotion(interaction, approve) {
    const channel = interaction.channel;
    if (!channel || !channel.topic?.startsWith("mswia:promotion:")) {
        return interaction.reply({ content: "❌ To nie jest ticket kadrowy.", ephemeral: true });
    }
    const member = await interaction.guild.members.fetch(interaction.user.id);
    if (!hasLeadership(member)) return interaction.reply({ content: "❌ Nie masz uprawnień do rozpatrywania wniosków kadrowych.", ephemeral: true });
    const requesterId = channel.topic.split(":")[2];
    if (requesterId === interaction.user.id) return interaction.reply({ content: "❌ Nie możesz zatwierdzić ani odrzucić własnego wniosku.", ephemeral: true });
    await interaction.showModal(makeModal("mswia:promotion:decision:" + (approve ? "approve" : "reject"), approve ? "Potwierdzenie zmiany stanowiska" : "Odrzucenie wniosku", [
        field("decision_reason", "Uzasadnienie decyzji", TextInputStyle.Paragraph)
    ]));
}

async function submitDecision(interaction, approve) {
    const channel = interaction.channel;
    if (!channel?.topic?.startsWith("mswia:promotion:")) return interaction.reply({ content: "❌ Ticket kadrowy nie istnieje.", ephemeral: true });
    const member = await interaction.guild.members.fetch(interaction.user.id);
    if (!hasLeadership(member)) return interaction.reply({ content: "❌ Brak uprawnień.", ephemeral: true });
    const requesterId = channel.topic.split(":")[2];
    if (requesterId === interaction.user.id) return interaction.reply({ content: "❌ Nie możesz rozpatrzyć własnego wniosku.", ephemeral: true });

    let roleResult = "Nie zmieniono ról — sprawdź konfigurację ról.";
    if (approve) {
        const requester = await interaction.guild.members.fetch(requesterId).catch(() => null);
        const source = roleByName(interaction.guild, SOURCE_ROLE);
        const target = roleByName(interaction.guild, TARGET_ROLE);
        if (!requester || !source || !target) {
            return interaction.reply({ content: "❌ Nie znaleziono wnioskodawcy lub jednej z wymaganych ról. Utwórz role Minister MSWiA i Dyrektor MSWiA.", ephemeral: true });
        }
        await requester.roles.remove(source, "Zatwierdzona zmiana stanowiska w MSWiA RP");
        await requester.roles.add(target, "Zatwierdzona zmiana stanowiska w MSWiA RP");
        roleResult = "Zmieniono role: odebrano " + SOURCE_ROLE + " i nadano " + TARGET_ROLE + ".";
    }
    const reason = interaction.fields.getTextInputValue("decision_reason");
    const embed = new EmbedBuilder().setTitle(approve ? "✅ WNIOSEK POTWIERDZONY" : "❌ WNIOSEK ODRZUCONY")
        .setDescription("**Decyzję wydał:** " + interaction.user + "\n**Wnioskodawca:** <@" + requesterId + ">\n" +
            "**Decyzja:** " + (approve ? "Potwierdzono zmianę stanowiska." : "Odrzucono zmianę stanowiska.") +
            "\n**Uzasadnienie:**\n" + reason + (approve ? "\n\n" + roleResult : ""))
        .setColor(approve ? 0x238636 : 0xB42318).setFooter({ text: "MSWiA RP • Decyzja kadrowa" });
    await channel.send({ embeds: [embed] });
    await interaction.reply({ content: approve ? "✅ Zatwierdzono wniosek i zaktualizowano role." : "❌ Odrzucono wniosek.", ephemeral: true });
}

async function showDocumentModal(interaction, type) {
    const config = {
        contract: ["Umowa RP", [
            field("party", "Strona umowy / pracownik"),
            field("position", "Stanowisko / zakres", TextInputStyle.Paragraph),
            field("amount", "Wynagrodzenie lub stawka")
        ]],
        invoice: ["Faktura RP – rozliczenie", [
            field("party", "Nabywca: frakcja / firma"),
            field("seller", "Wystawca: MSWiA / jednostka"),
            field("item", "Usługa / towar i opis", TextInputStyle.Paragraph),
            field("amount", "Kwota łączna i waluta"),
            field("due", "Termin płatności (DD.MM.RRRR)")
        ]],
        receipt: ["Paragon RP – potwierdzenie", [
            field("party", "Nabywca: frakcja / firma"),
            field("seller", "Sprzedawca: MSWiA / jednostka"),
            field("item", "Usługa / towar", TextInputStyle.Paragraph),
            field("amount", "Kwota łączna i waluta"),
            field("payment", "Metoda płatności (gotówka / przelew)")
        ]]
    }[type];
    await interaction.showModal(makeModal("mswia:doc:submit:" + type, config[0], config[1]));
}

async function generateDocument(interaction, type) {
    const config = {
        contract: ["UMOWA RP", "umowa"],
        invoice: ["FAKTURA RP – ROZLICZENIE", "faktura"],
        receipt: ["PARAGON RP – POTWIERDZENIE", "paragon"]
    }[type];
    const party = interaction.fields.getTextInputValue("party") || "Nie wskazano";
    const seller = type === "contract" ? "MSWiA RP" : interaction.fields.getTextInputValue("seller");
    const item = interaction.fields.getTextInputValue(type === "contract" ? "position" : "item");
    const amount = interaction.fields.getTextInputValue("amount");
    const extra = type === "invoice"
        ? [["Termin płatności", interaction.fields.getTextInputValue("due")], ["Status płatności", "OCZEKUJE NA OPŁACENIE"]]
        : type === "receipt"
            ? [["Metoda płatności", interaction.fields.getTextInputValue("payment")], ["Status", "POTWIERDZENIE TRANSAKCJI RP"]]
            : [["Status", "Wzór do uzupełnienia i zatwierdzenia przez strony"]];
    const number = (type === "invoice" ? "FV" : type === "receipt" ? "PAR" : "UM") +
        "/MSWiA/" + new Date().getFullYear() + "/" + Date.now().toString().slice(-6);
    const rows = [
        ["Wystawca / sprzedawca", seller],
        ["Nabywca / druga strona", party],
        [type === "contract" ? "Stanowisko / zakres" : "Usługa / towar", item],
        [type === "contract" ? "Wynagrodzenie / stawka" : "Kwota łączna (dane RP)", amount],
        ["Data wystawienia", new Date().toLocaleDateString("pl-PL")],
        ...extra
    ];
    const pdf = await makePdf(config[0], rows, number);
    const attachment = new AttachmentBuilder(pdf, { name: config[1] + "-" + number.replaceAll("/", "-") + ".pdf" });
    const embed = new EmbedBuilder().setTitle("📄 " + config[0])
        .setDescription("**Numer:** " + number + "\n**Wystawca:** " + seller +
            "\n**Nabywca:** " + party + "\n**Kwota:** " + amount +
            (type === "invoice" ? "\n**Termin płatności:** " + interaction.fields.getTextInputValue("due") +
                "\n**Status:** 🟡 Oczekuje na opłacenie" : "") +
            "\n\nDokument jest wzorem symulacyjnym na potrzeby serwera RP. Nie stanowi faktury VAT ani paragonu fiskalnego.")
        .setColor(0x123B6D).setFooter({ text: "MSWiA RP • Rozliczenia między frakcjami i firmami" });
    const components = type === "invoice" ? [new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId("mswia:invoice:paid:" + number).setLabel("Oznacz jako opłaconą").setEmoji("💰").setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId("mswia:invoice:cancel:" + number).setLabel("Anuluj fakturę").setEmoji("✖️").setStyle(ButtonStyle.Danger)
    )] : [];
    await interaction.reply({ embeds: [embed], files: [attachment], components, ephemeral: false });
}

async function updateInvoiceStatus(interaction, paid) {
    const member = await interaction.guild.members.fetch(interaction.user.id);
    if (!canManageEmployees(member)) {
        return interaction.reply({ content: "❌ Tylko kierownictwo MSWiA może zmieniać status rozliczenia.", ephemeral: true });
    }
    const message = interaction.message;
    const old = message.embeds[0];
    const description = (old.description || "").replace(
        /\*\*Status:\*\* [^\n]*/,
        "**Status:** " + (paid ? "🟢 OPŁACONA" : "🔴 ANULOWANA") + " • " + interaction.user.username
    );
    const embed = EmbedBuilder.from(old).setDescription(description).setColor(paid ? 0x238636 : 0xB42318);
    await message.edit({ embeds: [embed], components: [] });
    await interaction.reply({ content: paid ? "✅ Oznaczono fakturę jako opłaconą." : "✖️ Faktura została oznaczona jako anulowana.", ephemeral: true });
}


// ======================================================
// AKTA OSOBOWE I OBSŁUGA PRACOWNIKÓW (MSWiA RP)
// ======================================================

const EMPLOYEE_CATEGORY = "📁 AKTA OSOBOWE";
const EMPLOYEE_MANAGERS = [
    "👑 Minister MSWiA",
    "🏛️ Wiceminister MSWiA",
    "⭐ Dyrektor",
    "🛡️ Kierownictwo MSWiA",
    "🔧 Administrator"
];

function canManageEmployees(member) {
    return member.permissions.has(PermissionFlagsBits.Administrator) ||
        member.roles.cache.some(role => EMPLOYEE_MANAGERS.includes(role.name));
}

function employeeNumber(userId) {
    return "MSWIA-PR-" + userId.slice(-6);
}

async function ensureEmployeeCategory(guild) {
    let category = guild.channels.cache.find(ch =>
        ch.type === ChannelType.GuildCategory && ch.name === EMPLOYEE_CATEGORY
    );
    if (!category) {
        category = await guild.channels.create({
            name: EMPLOYEE_CATEGORY,
            type: ChannelType.GuildCategory,
            permissionOverwrites: [
                { id: guild.roles.everyone.id, deny: [PermissionFlagsBits.ViewChannel] }
            ]
        });
    }
    return category;
}

async function openEmployeeRegistration(interaction) {
    const member = await interaction.guild.members.fetch(interaction.user.id);
    if (!canManageEmployees(member)) {
        return interaction.reply({ content: "❌ Rejestrację pracowników może prowadzić wyłącznie Minister, Wiceminister, Dyrektor lub Kierownictwo.", ephemeral: true });
    }
    return interaction.showModal(makeModal("mswia:employee:register:submit", "Rejestracja pracownika MSWiA", [
        field("discord_id", "ID użytkownika Discord"),
        field("full_name", "Imię i nazwisko postaci"),
        field("position", "Stanowisko / stopień"),
        field("unit", "Jednostka organizacyjna"),
        field("start_date", "Data zatrudnienia (DD.MM.RRRR)")
    ]));
}

async function registerEmployee(interaction) {
    const manager = await interaction.guild.members.fetch(interaction.user.id);
    if (!canManageEmployees(manager)) {
        return interaction.reply({ content: "❌ Brak uprawnień do rejestracji pracowników.", ephemeral: true });
    }

    const rawId = interaction.fields.getTextInputValue("discord_id").trim().replace(/[<@!>]/g, "");
    if (!/^\d{17,20}$/.test(rawId)) {
        return interaction.reply({ content: "❌ Podaj prawidłowe ID użytkownika Discord (włącz tryb deweloperski i skopiuj ID).", ephemeral: true });
    }
    const employee = await interaction.guild.members.fetch(rawId).catch(() => null);
    if (!employee) {
        return interaction.reply({ content: "❌ Nie znaleziono tego użytkownika na serwerze.", ephemeral: true });
    }

    const category = await ensureEmployeeCategory(interaction.guild);
    const existing = interaction.guild.channels.cache.find(ch =>
        ch.type === ChannelType.GuildText && ch.parentId === category.id &&
        ch.topic === "mswia:employee:" + rawId
    );
    if (existing) {
        return interaction.reply({ content: "⚠️ Ten użytkownik ma już akta osobowe: " + existing, ephemeral: true });
    }

    const fullName = interaction.fields.getTextInputValue("full_name");
    const position = interaction.fields.getTextInputValue("position");
    const unit = interaction.fields.getTextInputValue("unit");
    const startDate = interaction.fields.getTextInputValue("start_date");
    const role = interaction.guild.roles.cache.find(r => r.name === position);
    const employeeRole = interaction.guild.roles.cache.find(r => r.name === "👮 Funkcjonariusz");

    const overwrites = [
        { id: interaction.guild.roles.everyone.id, deny: [PermissionFlagsBits.ViewChannel] },
        { id: employee.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.SendMessages, PermissionFlagsBits.AttachFiles] }
    ];
    for (const roleName of EMPLOYEE_MANAGERS) {
        const accessRole = interaction.guild.roles.cache.find(r => r.name === roleName);
        if (accessRole) overwrites.push({
            id: accessRole.id,
            allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.SendMessages]
        });
    }

    const channel = await interaction.guild.channels.create({
        name: "akta-" + employee.user.username.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 16),
        type: ChannelType.GuildText,
        parent: category.id,
        topic: "mswia:employee:" + rawId,
        permissionOverwrites: overwrites
    });

    if (role) await employee.roles.add(role, "Rejestracja pracownika MSWiA RP");
    else if (employeeRole) await employee.roles.add(employeeRole, "Rejestracja pracownika MSWiA RP");

    const embed = new EmbedBuilder()
        .setTitle("📁 AKTA OSOBOWE • MSWiA")
        .setDescription("**Pracownik:** " + employee + "\n**Imię i nazwisko postaci:** " + fullName +
            "\n**Numer pracownika:** " + employeeNumber(rawId) +
            "\n**Stanowisko / stopień:** " + position +
            "\n**Jednostka:** " + unit +
            "\n**Data zatrudnienia:** " + startDate +
            "\n**Status:** 🟢 Aktywny\n\n**Zarejestrował:** " + interaction.user)
        .setColor(0x123B6D)
        .setFooter({ text: "MSWiA RP • Historia zatrudnienia jest prowadzona w tym kanale." });

    const actions = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId("mswia:employee:leave").setLabel("Złóż wniosek urlopowy").setEmoji("🌴").setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId("mswia:employee:document").setLabel("Wygeneruj umowę RP").setEmoji("📄").setStyle(ButtonStyle.Secondary)
    );
    await channel.send({ content: employee.toString(), embeds: [embed], components: [actions] });
    await interaction.reply({ content: "✅ Zarejestrowano pracownika. Utworzono prywatne akta: " + channel, ephemeral: true });
}

async function submitLeaveRequest(interaction) {
    const member = await interaction.guild.members.fetch(interaction.user.id);
    const category = interaction.guild.channels.cache.find(ch =>
        ch.type === ChannelType.GuildCategory && norm(ch.name) === "tickety"
    );
    if (!category) return interaction.reply({ content: "❌ Nie znaleziono kategorii ticketów.", ephemeral: true });
    const employeeFile = interaction.guild.channels.cache.find(ch =>
        ch.type === ChannelType.GuildText && ch.topic === "mswia:employee:" + interaction.user.id
    );
    if (!employeeFile) return interaction.reply({ content: "❌ Nie masz jeszcze zarejestrowanych akt pracowniczych. Skontaktuj się z kierownictwem.", ephemeral: true });
    await interaction.showModal(makeModal("mswia:employee:leave:submit", "Wniosek urlopowy MSWiA", [
        field("leave_dates", "Termin urlopu"),
        field("leave_reason", "Powód / rodzaj nieobecności", TextInputStyle.Paragraph)
    ]));
}

async function createLeaveTicket(interaction) {
    const employeeFile = interaction.guild.channels.cache.find(ch =>
        ch.type === ChannelType.GuildText && ch.topic === "mswia:employee:" + interaction.user.id
    );
    if (!employeeFile) return interaction.reply({ content: "❌ Nie znaleziono Twoich akt pracowniczych.", ephemeral: true });
    const category = interaction.guild.channels.cache.find(ch =>
        ch.type === ChannelType.GuildCategory && norm(ch.name) === "tickety"
    );
    if (!category) return interaction.reply({ content: "❌ Nie znaleziono kategorii ticketów.", ephemeral: true });
    const dates = interaction.fields.getTextInputValue("leave_dates");
    const reason = interaction.fields.getTextInputValue("leave_reason");
    const overwrites = [
        { id: interaction.guild.roles.everyone.id, deny: [PermissionFlagsBits.ViewChannel] },
        { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] }
    ];
    for (const roleName of EMPLOYEE_MANAGERS) {
        const role = interaction.guild.roles.cache.find(r => r.name === roleName);
        if (role) overwrites.push({ id: role.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] });
    }
    const ticket = await interaction.guild.channels.create({
        name: "urlop-" + interaction.user.username.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 18),
        type: ChannelType.GuildText,
        parent: category.id,
        permissionOverwrites: overwrites
    });
    const embed = new EmbedBuilder().setTitle("🌴 WNIOSEK URLOPOWY • MSWiA")
        .setDescription("**Pracownik:** " + interaction.user + "\n**Termin:** " + dates +
            "\n**Uzasadnienie:**\n" + reason + "\n\n**Status:** 🟡 Oczekuje na decyzję.")
        .setColor(0xD69E2E);
    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId("mswia:leave:approve").setLabel("Zatwierdź").setEmoji("✅").setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId("mswia:leave:reject").setLabel("Odrzuć").setEmoji("❌").setStyle(ButtonStyle.Danger)
    );
    await ticket.send({ content: interaction.user.toString(), embeds: [embed], components: [row] });
    await interaction.reply({ content: "✅ Wniosek urlopowy został wysłany: " + ticket, ephemeral: true });
}

async function decideLeave(interaction, approve) {
    const member = await interaction.guild.members.fetch(interaction.user.id);
    if (!canManageEmployees(member)) return interaction.reply({ content: "❌ Tylko kierownictwo może rozpatrywać wnioski urlopowe.", ephemeral: true });
    const embed = new EmbedBuilder().setTitle(approve ? "✅ URLOP ZATWIERDZONY" : "❌ URLOP ODRZUCONY")
        .setDescription("**Decyzję wydał:** " + interaction.user + "\n**Status:** " + (approve ? "Zatwierdzono" : "Odrzucono") +
            "\n**Data decyzji:** " + new Date().toLocaleString("pl-PL"))
        .setColor(approve ? 0x238636 : 0xB42318);
    await interaction.channel.send({ embeds: [embed] });
    await interaction.reply({ content: approve ? "✅ Wniosek urlopowy zatwierdzony." : "❌ Wniosek urlopowy odrzucony.", ephemeral: true });
}

async function setupEmployeePanel(guild, panelChannel) {
    const recent = await panelChannel.messages.fetch({ limit: 100 }).catch(() => null);
    if (recent && recent.some(m => m.author.id === guild.client.user.id &&
        m.embeds.some(e => e.title === "🇵🇱 MSWiA • REJESTR PRACOWNIKÓW"))) return;

    const embed = new EmbedBuilder().setTitle("🇵🇱 MSWiA • REJESTR PRACOWNIKÓW")
        .setDescription("**Kierownictwo:** zarejestruj nowego pracownika, aby utworzyć jego prywatne akta osobowe i przypisać rolę.\n\n**Pracownik:** wniosek urlopowy możesz złożyć po rejestracji.")
        .setColor(0x123B6D).setFooter({ text: "MSWiA RP • Kadry" });
    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId("mswia:employee:register").setLabel("Zarejestruj pracownika").setEmoji("➕").setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId("mswia:employee:leave").setLabel("Wniosek urlopowy").setEmoji("🌴").setStyle(ButtonStyle.Primary)
    );
    await panelChannel.send({ embeds: [embed], components: [row] });
}

function registerFeatureHandlers(client) {
    client.on("interactionCreate", async interaction => {
        try {
            if (interaction.isButton()) {
                const id = interaction.customId;
                if (id === "mswia:promotion:request") return createPromotionTicket(interaction);
                if (id === "mswia:promotion:approve") return decidePromotion(interaction, true);
                if (id === "mswia:promotion:reject") return decidePromotion(interaction, false);
                if (id === "mswia:doc:contract") return showDocumentModal(interaction, "contract");
                if (id === "mswia:doc:invoice") return showDocumentModal(interaction, "invoice");
                if (id === "mswia:doc:receipt") return showDocumentModal(interaction, "receipt");
                if (id.startsWith("mswia:invoice:paid:")) return updateInvoiceStatus(interaction, true);
                if (id.startsWith("mswia:invoice:cancel:")) return updateInvoiceStatus(interaction, false);
                if (id === "mswia:employee:register") return openEmployeeRegistration(interaction);
                if (id === "mswia:employee:leave") return interaction.showModal(makeModal("mswia:employee:leave:submit", "Wniosek urlopowy MSWiA", [field("leave_dates", "Termin urlopu"), field("leave_reason", "Powód / rodzaj nieobecności", TextInputStyle.Paragraph)]));
                if (id === "mswia:leave:approve") return decideLeave(interaction, true);
                if (id === "mswia:leave:reject") return decideLeave(interaction, false);
            }
            if (interaction.isModalSubmit()) {
                const id = interaction.customId;
                if (id === "mswia:promotion:submit") return submitPromotion(interaction);
                if (id === "mswia:promotion:decision:approve") return submitDecision(interaction, true);
                if (id === "mswia:promotion:decision:reject") return submitDecision(interaction, false);
                if (id === "mswia:doc:submit:contract") return generateDocument(interaction, "contract");
                if (id === "mswia:doc:submit:invoice") return generateDocument(interaction, "invoice");
                if (id === "mswia:doc:submit:receipt") return generateDocument(interaction, "receipt");
                if (id === "mswia:employee:register:submit") return registerEmployee(interaction);
                if (id === "mswia:employee:leave:submit") return createLeaveTicket(interaction);
            }
        } catch (error) {
            console.error("❌ Błąd modułu kadr i dokumentów:", error);
            if (!interaction.replied && !interaction.deferred) {
                await interaction.reply({ content: "❌ Wystąpił błąd podczas obsługi sprawy.", ephemeral: true }).catch(() => {});
            }
        }
    });
}

module.exports = { setupFeatures, registerFeatureHandlers };
