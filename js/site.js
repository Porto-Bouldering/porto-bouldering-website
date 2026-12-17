// Shared behaviour for every page. Each part only runs when its markup is on the page:
// the header menu (all pages), the copy-email toast and contact form (contact pages), the topos list (topos pages).

// Header menu (hamburger): toggle, close on Escape or an outside click.
{
  const header = document.querySelector(".nav");
  const toggle = header && header.querySelector(".menu-toggle");
  if (toggle) {
    const setOpen = (open) => {
      header.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
    };
    toggle.addEventListener("click", () => setOpen(!header.classList.contains("open")));
    document.addEventListener("click", (e) => {
      if (!header.contains(e.target)) setOpen(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && header.classList.contains("open")) {
        setOpen(false);
        toggle.focus();
      }
    });
  }
}

const toast = document.querySelector(".toast");
let toastTimer;

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 2000);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Fallback for browsers without the Clipboard API
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "absolute";
    field.style.left = "-9999px";
    document.body.appendChild(field);
    field.select();
    document.execCommand("copy");
    field.remove();
  }
}

// Copy-email button: copies the address and confirms with a toast.
function initEmailButtons(root) {
  root.querySelectorAll("button.email").forEach((button) => {
    button.addEventListener("click", async () => {
      await copyText(button.dataset.email);
      showToast(button.dataset.copied || "Copied");
    });
  });
}
initEmailButtons(document);

// Contact form: client-side validation, honeypot, minimum delay, then POST to Web3Forms.
function initContactForm(root) {
  const contactForm = root.querySelector("#contact-form");
  if (!contactForm) return;
  {
  const ENDPOINT = "https://api.web3forms.com/submit";
  const MIN_DELAY_MS = 3000;
  const MESSAGE_MIN = 10;
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const d = contactForm.dataset;
  const mountedAt = Date.now();
  const submitBtn = contactForm.querySelector("button[type=submit]");
  const submitErr = document.getElementById("contact-submit-err");
  const success = document.getElementById("contact-success");
  const fields = ["name", "email", "message"];

  const setError = (field, text) => {
    const input = document.getElementById("contact-" + field);
    const out = document.getElementById("contact-" + field + "-err");
    out.textContent = text || "";
    input.setAttribute("aria-invalid", text ? "true" : "false");
    if (text) input.setAttribute("aria-describedby", out.id);
    else input.removeAttribute("aria-describedby");
  };

  const showSubmitError = (text) => {
    submitErr.textContent = text;
    submitErr.hidden = !text;
  };

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submitBtn.disabled) return;
    showSubmitError("");

    const value = Object.fromEntries(fields.map((f) => [f, contactForm.elements[f].value.trim()]));
    const errors = {};
    if (!value.name) errors.name = d.required;
    if (!value.email) errors.email = d.required;
    else if (!EMAIL_RE.test(value.email)) errors.email = d.invalidEmail;
    if (!value.message) errors.message = d.required;
    else if (value.message.length < MESSAGE_MIN) errors.message = d.tooShort;
    fields.forEach((f) => setError(f, errors[f]));
    if (Object.keys(errors).length) return;

    if (Date.now() - mountedAt < MIN_DELAY_MS) return showSubmitError(d.tooFast);
    if (!d.accessKey || d.accessKey.startsWith("YOUR_")) return showSubmitError(d.error);

    submitBtn.disabled = true;
    submitBtn.textContent = d.sending;
    try {
      const body = new FormData(contactForm);
      body.set("access_key", d.accessKey);
      body.set("subject", `${d.subject} ${value.name}`);
      body.set("from_name", value.name);
      body.set("replyto", value.email);
      const response = await fetch(ENDPOINT, { method: "POST", body, headers: { Accept: "application/json" } });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error("rejected");
      contactForm.hidden = true;
      success.hidden = false;
    } catch {
      showSubmitError(d.error);
      submitBtn.disabled = false;
      submitBtn.textContent = d.send;
    }
  });
  }
}
initContactForm(document);

// Topos page: render download cards from /topos/topos.json, grouped by sector.
function initTopos(root) {
  const toposList = root.querySelector("#topos-list");
  if (!toposList) return;
  {
  const lang = document.documentElement.lang;
  const emptyMessage = toposList.dataset.empty;
  const errorMessage = toposList.dataset.error;
  const downloadLabel = toposList.dataset.download;
  const dateFormat = new Intl.DateTimeFormat(lang, { year: "numeric", month: "long", timeZone: "UTC" });

  const showMessage = (text) => {
    toposList.innerHTML = "";
    const p = document.createElement("p");
    p.className = "empty";
    p.textContent = text;
    toposList.appendChild(p);
  };

  fetch("/topos/topos.json")
    .then((response) => {
      if (!response.ok) throw new Error(response.statusText);
      return response.json();
    })
    .then((topos) => {
      if (!topos.length) return showMessage(emptyMessage);

      const bySector = new Map();
      for (const topo of topos) {
        const sector = topo.sector || "";
        if (!bySector.has(sector)) bySector.set(sector, []);
        bySector.get(sector).push(topo);
      }

      toposList.innerHTML = "";
      for (const [sector, items] of bySector) {
        if (sector) {
          const title = document.createElement("h2");
          title.className = "sector-title";
          title.textContent = sector;
          toposList.appendChild(title);
        }
        const list = document.createElement("div");
        list.className = "topo-list";
        for (const topo of items) {
          const row = document.createElement("div");
          row.className = "topo";

          // Optional first-page preview: add "thumb": "name.jpg" in topos.json.
          if (topo.thumb) {
            const thumb = document.createElement("img");
            thumb.className = "topo-thumb";
            thumb.src = "/topos/files/" + encodeURIComponent(topo.thumb);
            thumb.alt = "";
            thumb.loading = "lazy";
            row.appendChild(thumb);
          }

          const info = document.createElement("div");
          const name = document.createElement("h3");
          name.className = "topo-name";
          name.textContent = topo.name;
          info.appendChild(name);

          const meta = document.createElement("p");
          meta.className = "topo-meta";
          for (const value of [topo.date && dateFormat.format(new Date(topo.date)), topo.size]) {
            if (!value) continue;
            const item = document.createElement("span");
            item.textContent = value;
            meta.appendChild(item);
          }
          if (meta.childElementCount) info.appendChild(meta);
          row.appendChild(info);

          const link = document.createElement("a");
          link.className = "btn";
          link.href = "/topos/files/" + encodeURIComponent(topo.file);
          link.setAttribute("download", "");
          link.textContent = downloadLabel;
          row.appendChild(link);

          list.appendChild(row);
        }
        toposList.appendChild(list);
      }
    })
    .catch(() => showMessage(errorMessage));
  }
}
initTopos(document);

// Home map: a click on a boulder opens its page in the side pane instead of navigating. The boulders stay real links,
// so without JavaScript (or with a modifier key / middle click) they just open the page. The address gets a #hash
// (/#topos) so the open pane survives a reload, can be shared, and the browser's back button closes it.
{
  const pane = document.getElementById("pane");
  const boulders = [...document.querySelectorAll("a.boulder")];
  if (pane && boulders.length) {
    const body = document.getElementById("pane-body");
    const closeButton = pane.querySelector(".pane-close");
    const maps = document.querySelectorAll(".boulders svg");
    const cache = new Map();
    const slugOf = (href) => new URL(href, location.href).pathname.split("/").filter(Boolean).pop();
    // Each boulder is drawn twice (landscape and phone layout); only one is visible, the other is display: none.
    const findBoulder = (slug) => {
      const copies = boulders.filter((b) => slugOf(b.getAttribute("href")) === slug);
      return copies.find((b) => b.getClientRects().length) || copies[0];
    };
    let current = null;
    let requestId = 0;

    // iOS Safari only applies :active (the pressed look) when the element has a touch listener.
    boulders.forEach((b) => b.addEventListener("touchstart", () => {}, { passive: true }));

    const message = (text) => {
      body.innerHTML = "";
      const p = document.createElement("p");
      p.className = "pane-status";
      p.textContent = text;
      body.appendChild(p);
    };

    async function pageContent(href) {
      if (!cache.has(href)) {
        const response = await fetch(href);
        if (!response.ok) throw new Error(response.statusText);
        const doc = new DOMParser().parseFromString(await response.text(), "text/html");
        const main = doc.querySelector("main.page");
        if (!main) throw new Error("no content");
        cache.set(href, main.innerHTML);
      }
      return cache.get(href);
    }

    async function show(slug) {
      const boulder = slug && findBoulder(slug);
      const id = ++requestId;
      const open = boulder && slugOf(boulder.getAttribute("href"));
      boulders.forEach((b) => b.classList.toggle("open", slugOf(b.getAttribute("href")) === open));
      if (!boulder) {
        const hadFocus = pane.contains(document.activeElement);
        pane.classList.remove("open");
        document.body.classList.remove("pane-open");
        pane.setAttribute("aria-hidden", "true");
        if (hadFocus && current) current.focus({ preventScroll: true });
        current = null;
        return;
      }
      const wasOpen = pane.classList.contains("open");
      current = boulder;
      pane.classList.add("open");
      document.body.classList.add("pane-open");
      pane.setAttribute("aria-hidden", "false");
      if (!wasOpen) closeButton.focus({ preventScroll: true });
      const href = boulder.getAttribute("href");
      if (!cache.has(href)) message(pane.dataset.loading);
      try {
        const html = await pageContent(href);
        if (id !== requestId) return; // a newer click took over
        body.innerHTML = html;
        pane.scrollTop = 0;
        initEmailButtons(body);
        initContactForm(body);
        initTopos(body);
      } catch {
        if (id === requestId) message(pane.dataset.error);
      }
    }

    const fromHash = () => show(decodeURIComponent(location.hash.slice(1)));
    const close = () => {
      if (location.hash) history.replaceState(null, "", location.pathname + location.search);
      show(null);
    };

    boulders.forEach((boulder) => {
      boulder.addEventListener("click", (e) => {
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
        e.preventDefault();
        const slug = slugOf(boulder.getAttribute("href"));
        if (location.hash.slice(1) !== slug) history.pushState(null, "", "#" + slug);
        show(slug);
      });
    });
    closeButton.addEventListener("click", close);
    maps.forEach((map) =>
      map.addEventListener("click", (e) => {
        if (pane.classList.contains("open") && !e.target.closest("a.boulder")) close();
      })
    );
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && pane.classList.contains("open")) close();
    });
    window.addEventListener("popstate", fromHash);
    window.addEventListener("hashchange", fromHash);
    if (location.hash.length > 1) fromHash();
  }
}
