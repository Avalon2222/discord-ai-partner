/** Potong teks jadi beberapa pesan supaya tidak melewati batas 2000 karakter Discord. */
export function splitMessage(text, limit = 1900) {
  const chunks = [];
  let rest = text.trim();
  while (rest.length > limit) {
    let cut = rest.lastIndexOf("\n", limit);
    if (cut < limit * 0.5) cut = rest.lastIndexOf(" ", limit);
    if (cut < limit * 0.5) cut = limit;
    chunks.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest) chunks.push(rest);
  return chunks;
}

/** Hapus mention bot (user maupun role bawaannya) dari isi pesan supaya model tidak bingung. */
export function stripMention(content, botId, botRoleId) {
  let out = content.replace(new RegExp(`<@!?${botId}>`, "g"), "");
  if (botRoleId) out = out.replace(new RegExp(`<@&${botRoleId}>`, "g"), "");
  return out.trim();
}
