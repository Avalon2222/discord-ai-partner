import http from "node:http";
import { Client, GatewayIntentBits, Partials, ChannelType } from "discord.js";
import { createProvider } from "./providers/index.js";
import { ChannelMemory } from "./memory.js";
import { buildSystemPrompt } from "./prompt.js";
import { splitMessage, stripMention } from "./utils.js";

const BOT_NAME = process.env.BOT_NAME || "Partner";
const COMPANY_NAME = process.env.COMPANY_NAME || "";
const ALWAYS_REPLY_CHANNELS = new Set(
  (process.env.ALWAYS_REPLY_CHANNELS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
);
const MEMORY_MESSAGES = Number(process.env.MEMORY_MESSAGES || 20);
const PORT = Number(process.env.PORT || 3000);

if (!process.env.DISCORD_TOKEN) {
  console.error("DISCORD_TOKEN belum diisi. Lihat .env.example.");
  process.exit(1);
}

const provider = createProvider();
const memory = new ChannelMemory(MEMORY_MESSAGES);
const systemPrompt = buildSystemPrompt({ botName: BOT_NAME, companyName: COMPANY_NAME });

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.DirectMessages,
  ],
  partials: [Partials.Channel],
});

function shouldReply(message, botUser) {
  if (message.channel.type === ChannelType.DM) return true;
  if (message.mentions.users.has(botUser.id)) return true;
  // Discord membuat role otomatis bernama sama dengan bot. Kalau yang dipilih di
  // autocomplete adalah role itu, mention-nya berbentuk <@&roleId>, bukan <@userId>.
  const botRoleId = message.guild?.members.me?.roles.botRole?.id;
  if (botRoleId && message.mentions.roles.has(botRoleId)) return true;
  if (ALWAYS_REPLY_CHANNELS.has(message.channelId)) return true;
  if (message.reference && message.mentions.repliedUser?.id === botUser.id) return true;
  return false;
}

client.once("clientReady", () => {
  console.log(`Bot online sebagai ${client.user.tag}, provider ${provider.name}`);
});

client.on("messageCreate", async (message) => {
  if (message.author.bot) return;
  if (!shouldReply(message, client.user)) return;

  const botRoleId = message.guild?.members.me?.roles.botRole?.id;
  const text = stripMention(message.content, client.user.id, botRoleId);

  if (/^(reset|lupain|clear)$/i.test(text)) {
    memory.clear(message.channelId);
    await message.reply("Oke, memori channel ini gue kosongin. Mulai dari nol.");
    return;
  }

  if (!text) {
    await message.reply(`Iya? Mau bahas apa? Mention gue atau balas pesan gue aja.`);
    return;
  }

  const userLine = `${message.member?.displayName ?? message.author.username}: ${text}`;
  memory.push(message.channelId, "user", userLine);

  try {
    await message.channel.sendTyping();
    const answer = await provider.chat({
      system: systemPrompt,
      messages: memory.get(message.channelId),
    });
    const safeAnswer = answer || "Hmm, gue blank. Coba tanya lagi dengan kata lain.";
    memory.push(message.channelId, "assistant", safeAnswer);

    const chunks = splitMessage(safeAnswer);
    await message.reply({ content: chunks[0], allowedMentions: { repliedUser: false } });
    for (const chunk of chunks.slice(1)) {
      await message.channel.send(chunk);
    }
  } catch (err) {
    console.error("Gagal menjawab:", err);
    await message.reply("Lagi error di sisi AI nih. Coba lagi sebentar ya.");
  }
});

// Health check kecil supaya bisa di-host sebagai web service gratis (Render, dll).
http
  .createServer((req, res) => {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(
      JSON.stringify({
        ok: true,
        bot: client.user?.tag ?? null,
        provider: provider.name,
        uptime: Math.round(process.uptime()),
      }),
    );
  })
  .listen(PORT, () => console.log(`Health check di port ${PORT}`));

client.login(process.env.DISCORD_TOKEN);
