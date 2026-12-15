/* No computador, wa.me para numa página que oferece baixar o aplicativo.
   Aqui o clique vai direto para a conversa no WhatsApp Web. No celular o wa.me já abre o aplicativo. */
const phone = /Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent);

export function direct(url: string) {
  const u = new URL(url);
  if (phone || u.hostname !== "wa.me") return url;
  const q = new URLSearchParams({ phone: u.pathname.slice(1) });
  const text = u.searchParams.get("text");
  if (text) q.set("text", text);
  return `https://web.whatsapp.com/send?${q}`;
}

if (!phone)
  addEventListener("click", e => {
    const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="https://wa.me/"]');
    if (!a || e.defaultPrevented) return;
    e.preventDefault(); // o link continua wa.me, para a medição de cliques
    window.open(direct(a.href), "_blank", "noopener,noreferrer");
  });
