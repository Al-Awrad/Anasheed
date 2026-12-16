const $ = (selector) => document.querySelector(selector);
const songs = [...document.querySelectorAll("main section")];
const links = [...document.querySelectorAll(".section-link")];
const dialog = $("dialog"),
  settings = $("#settings"),
  query = $("#query");
const numeral = (n) => n.toLocaleString("ar-EG");
const normalize = (s) =>
  s
    .normalize("NFKD")
    .replace(/[ـ\p{M}]/gu, "")
    .replace(/ى/g, "ي")
    .replace(/\s+/g, " ")
    .trim();
const searchable = songs.map((s) => normalize(s.textContent));
function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem("anasheed." + key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function write(key, value) {
  try {
    localStorage.setItem("anasheed." + key, JSON.stringify(value));
  } catch {}
}
let index = 0,
  scale = read("size", 1);
const saved = new Set(read("favorites", []));
function mark() {
  const active = saved.has(songs[index].id);
  $("#save").setAttribute("aria-pressed", active);
  $("#save").setAttribute(
    "aria-label",
    active ? "إزالة من المفضلة" : "حفظ في المفضلة",
  );
}
$("#save").onclick = () => {
  const id = songs[index].id;
  if (saved.has(id)) saved.delete(id);
  else saved.add(id);
  write("favorites", [...saved]);
  mark();
};
function display() {
  index = Math.max(
    0,
    songs.findIndex((s) => location.hash === "#" + s.id),
  );
  songs.forEach((song, i) => song.classList.toggle("active", i === index));
  links.forEach((link, i) => {
    link.classList.toggle("active", i === index);
    if (i === index) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  const next = (index + 1) % songs.length;
  $("#prev").href = links[(index + songs.length - 1) % songs.length].hash;
  $("#next").href = $("#continue").href = links[next].hash;
  $("#continue").textContent = "التالي  ·  " + links[next].textContent + "  ←";
  $("#position").textContent =
    "النشيد " + numeral(index + 1) + " من " + numeral(songs.length);
  document.title = links[index].textContent + " | الأناشيد";
  mark();
  setOptions(false);
  window.scrollTo(0, 0);
}
function filter() {
  const term = normalize(query.value),
    only = $("#favorites").getAttribute("aria-pressed") === "true";
  let count = 0;
  links.forEach((link, i) => {
    const match =
      searchable[i].includes(term) && (!only || saved.has(songs[i].id));
    link.parentElement.hidden = !match;
    if (match) count++;
  });
  $("#total").textContent = count
    ? numeral(count) + " من " + numeral(songs.length)
    : only && !saved.size
      ? "لم تحفظ أي نشيد بعد"
      : "لا توجد نتائج";
}
links.forEach((link, i) => {
  link.dataset.number = numeral(i + 1);
  link.onclick = () => {
    dialog.close();
    if (i === index) window.scrollTo(0, 0);
  };
});
query.oninput = filter;
$("#favorites").onclick = (e) => {
  const btn = e.currentTarget;
  btn.setAttribute("aria-pressed", btn.getAttribute("aria-pressed") !== "true");
  filter();
};
document.querySelectorAll(".catalog").forEach(
  (b) =>
    (b.onclick = () => {
      query.value = "";
      $("#favorites").setAttribute("aria-pressed", false);
      filter();
      dialog.showModal();
      links[index].scrollIntoView({ block: "center" });
    }),
);
$("#close").onclick = () => dialog.close();
dialog.onclick = (e) => {
  if (e.target === dialog && e.clientX < dialog.getBoundingClientRect().left)
    dialog.close();
};
function setOptions(show) {
  settings.hidden = !show;
  $("#options").setAttribute("aria-expanded", show);
}
$("#options").onclick = () => setOptions(settings.hidden);
document.addEventListener("click", (e) => {
  if (!e.target.closest("#options,#settings")) setOptions(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !settings.hidden) {
    setOptions(false);
    $("#options").focus();
  }
});
function resize(delta) {
  scale = Math.max(0.8, Math.min(3, Math.round((scale + delta) * 10) / 10));
  document.documentElement.style.setProperty("--scale", scale);
  $("#plus").disabled = scale >= 3;
  $("#minus").disabled = scale <= 0.8;
  write("size", scale);
}
$("#plus").onclick = () => resize(0.1);
$("#minus").onclick = () => resize(-0.1);
function theme(name) {
  document.documentElement.dataset.theme = name;
  for (const b of document.querySelectorAll(".theme-btn")) {
    b.setAttribute("aria-label", b.title);
    b.setAttribute("aria-pressed", b.dataset.theme === name);
    b.onclick = () => {
      theme(b.dataset.theme);
      write("theme", b.dataset.theme);
    };
  }
}
history.scrollRestoration = "manual";
window.addEventListener("hashchange", display);
theme(read("theme", "dark"));
resize(0);
display();
