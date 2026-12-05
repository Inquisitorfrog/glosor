(() => {
  const $ = (id) => document.getElementById(id);

  // ---- Data ----
  const ordlista = (typeof ORD !== "undefined" && Array.isArray(ORD) ? ORD : [])
    .filter((p) => Array.isArray(p) && p[0] && p[1])
    .map(([sv, da]) => ({ sv: String(sv).trim(), da: String(da).trim() }));

  // ---- Tillstånd ----
  let valtAntal = 10;      // siffra, eller Infinity för "Alla"
  let runda = [];          // orden i den pågående rundan
  let index = 0;           // vilket ord vi står på
  let fel = [];            // ord man svarat fel på i rundan
  let besvarat = false;    // har aktuellt ord rättats?

  // ---- Hjälpfunktioner ----
  // Jämförelse: exakt match, men stor/liten bokstav och mellanslag runt ordet spelar ingen roll
  const normalisera = (s) => s.normalize("NFC").trim().replace(/\s+/g, " ").toLocaleLowerCase("da");

  function blanda(lista) {
    const a = lista.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function visa(skarm) {
    for (const s of document.querySelectorAll(".screen")) s.hidden = s.id !== skarm;
    window.scrollTo(0, 0);
  }

  // ---- Startskärm ----
  function uppdateraStart() {
    const n = Math.min(valtAntal, ordlista.length);
    $("antalOrd").textContent = ordlista.length
      ? `${ordlista.length} ord i listan`
      : "Inga ord i listan än – lägg till ord i ord.js.";
    $("startKnapp").disabled = ordlista.length === 0 || !(n > 0);
    $("startKnapp").textContent = n > 0 ? `Starta (${n} ord)` : "Starta";
  }

  $("val").addEventListener("click", (e) => {
    const knapp = e.target.closest("button[data-n]");
    if (!knapp) return;
    for (const b of $("val").querySelectorAll("button")) b.setAttribute("aria-pressed", String(b === knapp));
    valtAntal = knapp.dataset.n === "all" ? Infinity : Number(knapp.dataset.n);
    $("eget").value = "";
    uppdateraStart();
  });

  $("eget").addEventListener("input", () => {
    const n = parseInt($("eget").value, 10);
    for (const b of $("val").querySelectorAll("button")) b.setAttribute("aria-pressed", "false");
    valtAntal = n > 0 ? n : 0;
    uppdateraStart();
  });

  $("startKnapp").addEventListener("click", () => {
    const n = Math.min(valtAntal, ordlista.length);
    if (n > 0) startaRunda(blanda(ordlista).slice(0, n));
  });

  // ---- Rundan ----
  function startaRunda(lista) {
    runda = blanda(lista);
    index = 0;
    fel = [];
    visa("runda");
    visaOrd();
  }

  function visaOrd() {
    const ord = runda[index];
    $("pos").textContent = `${index + 1} / ${runda.length}`;
    $("barFyll").style.width = `${(index / runda.length) * 100}%`;
    $("ordet").textContent = ord.sv;
    const svar = $("svar");
    svar.value = "";
    svar.className = "";
    $("feedback").textContent = "";
    $("feedback").className = "feedback";
    $("svarKnapp").textContent = "Svara";
    besvarat = false;
    svar.focus();
  }

  function kontrolleraSvar() {
    const svar = $("svar");
    const text = svar.value;
    const fb = $("feedback");
    if (!text.trim()) {
      fb.textContent = "Skriv ett svar först";
      fb.className = "feedback tom";
      return;
    }
    const ord = runda[index];
    if (normalisera(text) === normalisera(ord.da)) {
      fb.textContent = "Rätt!";
      fb.className = "feedback ratt";
      svar.className = "ratt";
    } else {
      fel.push({ sv: ord.sv, da: ord.da, svar: text.trim() });
      fb.textContent = `Fel – rätt svar: ${ord.da}`;
      fb.className = "feedback fel";
      svar.className = "fel";
    }
    besvarat = true;
    $("barFyll").style.width = `${((index + 1) / runda.length) * 100}%`;
    $("svarKnapp").textContent = index + 1 < runda.length ? "Nästa" : "Se resultat";
  }

  function nastaOrd() {
    index++;
    if (index < runda.length) visaOrd();
    else visaResultat();
  }

  $("svarForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (besvarat) nastaOrd();
    else kontrolleraSvar();
  });

  // Tar bort "Skriv ett svar först" så fort man börjar skriva
  $("svar").addEventListener("input", () => {
    if (!besvarat && $("feedback").classList.contains("tom")) {
      $("feedback").textContent = "";
      $("feedback").className = "feedback";
    }
  });

  $("avbryt").addEventListener("click", () => {
    $("svar").blur();
    visa("start");
  });

  // ---- Resultat ----
  function visaResultat() {
    $("svar").blur();
    const ratt = runda.length - fel.length;
    $("poang").textContent = `${ratt} av ${runda.length}`;

    const lista = $("felLista");
    lista.textContent = "";

    if (fel.length === 0) {
      $("resultatText").textContent = "Alla rätt! 🎉";
      $("felBlock").hidden = true;
      $("ovaKnapp").hidden = true;
    } else {
      $("resultatText").textContent = fel.length === 1 ? "1 ord att öva mer på." : `${fel.length} ord att öva mer på.`;
      $("felBlock").hidden = false;
      $("ovaKnapp").hidden = false;
      $("ovaKnapp").textContent = `Öva på felen (${fel.length})`;
      for (const f of fel) {
        const li = document.createElement("li");
        const sv = document.createElement("span");
        sv.className = "sv";
        sv.textContent = f.sv;
        const da = document.createElement("span");
        da.className = "da";
        da.textContent = f.da;
        const du = document.createElement("span");
        du.className = "du";
        du.textContent = `Du skrev: ${f.svar}`;
        li.append(sv, " → ", da, du);
        lista.append(li);
      }
    }
    visa("resultat");
  }

  $("ovaKnapp").addEventListener("click", () => {
    startaRunda(fel.map(({ sv, da }) => ({ sv, da })));
  });

  $("nyKnapp").addEventListener("click", () => {
    uppdateraStart();
    visa("start");
  });

  // ---- Start ----
  uppdateraStart();

  // Offline-stöd (fungerar bara när appen körs via http/https, t.ex. GitHub Pages)
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();
