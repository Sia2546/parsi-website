// Hands the answer of Telegram to the app that asked for it. Nothing is stored.
(() => {
  const given = new URLSearchParams(location.search);
  // The app wrote where it waits: "a" for the phone, or a port of this computer.
  const [where, lang] = (given.get("state") || "").split(".");
  const fa = (lang || navigator.language).startsWith("fa");
  document.documentElement.lang = fa ? "fa" : "en";
  document.documentElement.dir = fa ? "rtl" : "ltr";
  document.title = fa ? "پیوستن – گاه‌شمار پارسی" : "Sign in – Parsi Calendar";
  for (const part of document.querySelectorAll("[data-lang]")) part.hidden = part.dataset.lang !== (fa ? "fa" : "en");
  history.replaceState(null, "", location.pathname);

  const port = /^\d{4,5}$/.test(where) ? Number(where) : 0;
  const base = where === "a" ? "xyz.parsicalendar.app://signin" : port >= 1024 && port <= 65535 ? `http://127.0.0.1:${port}/` : "";
  const answer = new URLSearchParams();
  for (const name of ["code", "state", "error"]) if (given.get(name)) answer.set(name, given.get(name));
  if (!base || !(answer.has("code") || answer.has("error"))) return;
  for (const link of document.querySelectorAll(".open")) {
    link.href = `${base}?${answer}`;
    link.hidden = false;
  }
  for (const text of document.querySelectorAll(".idle")) text.hidden = true;
  for (const text of document.querySelectorAll(".ready")) text.hidden = false;
  // Some browsers open an app only after a tap, so the button stays.
  location.href = `${base}?${answer}`;
})();
