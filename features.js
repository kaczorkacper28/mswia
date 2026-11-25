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
const TARGET_ROLE = "⭐ Dyrektor MSWiA";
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
        m.embeds.some(e => e.title === "🇵🇱 MSWiA • KADRY I DOKUMENTY"))) return;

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
        contract: ["Umowa RP", [field("party", "Strona umowy / pracownik"), field("position", "Stanowisko / zakres"), field("amount", "Wynagrodzenie lub stawka")]],
        invoice: ["Faktura RP", [field("party", "Nabywca"), field("item", "Nazwa usługi / towaru"), field("amount", "Kwota i waluta")]],
        receipt: ["Paragon RP", [field("party", "Nabywca (opcjonalnie)", TextInputStyle.Short, false), field("item", "Nazwa usługi / towaru"), field("amount", "Kwota i waluta")]]
    }[type];
    await interaction.showModal(makeModal("mswia:doc:submit:" + type, config[0], config[1]));
}

async function generateDocument(interaction, type) {
    const config = {
        contract: ["UMOWA RP", "umowa"],
        invoice: ["FAKTURA RP", "faktura"],
        receipt: ["PARAGON RP", "paragon"]
    }[type];
    const party = interaction.fields.getTextInputValue("party") || "Nie wskazano";
    const item = interaction.fields.getTextInputValue(type === "contract" ? "position" : "item");
    const amount = interaction.fields.getTextInputValue("amount");
    const number = "MSWIA-RP-" + new Date().getFullYear() + "-" + Date.now().toString().slice(-6);
    const rows = type === "contract"
        ? [["Strony umowy", party], ["Stanowisko / zakres", item], ["Wynagrodzenie / stawka", amount], ["Status", "Wzór do uzupełnienia i zatwierdzenia przez strony"]]
        : [["Nabywca", party], ["Towar / usługa", item], ["Kwota (dane symulacyjne)", amount], ["Status", "Dokument demonstracyjny — nie stanowi dowodu księgowego"]];
    const pdf = await makePdf(config[0], rows, number);
    const attachment = new AttachmentBuilder(pdf, { name: config[1] + "-" + number + ".pdf" });
    const embed = new EmbedBuilder().setTitle("📄 Wygenerowano dokument RP")
        .setDescription("**Numer:** " + number + "\n**Rodzaj:** " + config[0] +
            "\n\nPlik jest wzorem symulacyjnym na potrzeby serwera. Nie jest dokumentem urzędowym, fakturą VAT ani paragonem fiskalnym.")
        .setColor(0x123B6D);
    await interaction.reply({ embeds: [embed], files: [attachment], ephemeral: false });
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
            }
            if (interaction.isModalSubmit()) {
                const id = interaction.customId;
                if (id === "mswia:promotion:submit") return submitPromotion(interaction);
                if (id === "mswia:promotion:decision:approve") return submitDecision(interaction, true);
                if (id === "mswia:promotion:decision:reject") return submitDecision(interaction, false);
                if (id === "mswia:doc:submit:contract") return generateDocument(interaction, "contract");
                if (id === "mswia:doc:submit:invoice") return generateDocument(interaction, "invoice");
                if (id === "mswia:doc:submit:receipt") return generateDocument(interaction, "receipt");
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
