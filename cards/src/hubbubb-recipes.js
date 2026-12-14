/* Hubbubb recipes — the household cookbook as a sidebar panel.

   Drawn as an open book: chapter tabs along the top edge, the contents of
   the chapter on the left page, one recipe (or the form, or the "find one
   online" box) on the right. Everything goes through the integration's
   recipe_* services with a response, so the panel needs nothing but a Home
   Assistant session. The pure parts (line splitting, filtering, the form ->
   service data shape) are exported so test/recipes.mjs can assert them
   without a browser. */
import { LitElement, css, html, nothing } from "lit";

const BUILD =
  ((new Error().stack || "").match(/\/(\d+\.\d+\.\d+)\//) || [])[1] || "dev";
console.info(`hubbubb-recipes ${BUILD}`);

/* The chapters, in shelf order - recipes.py CATEGORIES plus its fallback. */
export const CATEGORIES = ["Breakfast", "Mains", "Soups", "Sides & Salads", "Snacks", "Desserts", "Drinks", "Other"];
const ALL = "All";
const TAB_HUE = {
  [ALL]: "#5a4636",
  Breakfast: "#8f6012",
  Mains: "#a4452c",
  Soups: "#a3541c",
  "Sides & Salads": "#4e6f3f",
  Snacks: "#3d6887",
  Desserts: "#a14563",
  Drinks: "#5f4f8f",
  Other: "#6b6052",
};

/* Textarea text -> one item per entry, blanks and list bullets dropped. */
export const parseLines = (text) =>
  String(text || "")
    .split("\n")
    .map((l) => l.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, "").trim())
    .filter(Boolean);

/* Case-insensitive match on title or any ingredient, alphabetical; a chapter
   other than All keeps only its own recipes. */
export const filterRecipes = (recipes, q, tab = ALL) => {
  const needle = (q || "").trim().toLowerCase();
  const rows = recipes.filter(
    (r) =>
      (tab === ALL || (r.category || "Other") === tab) &&
      (!needle ||
        r.title.toLowerCase().includes(needle) ||
        (r.ingredients || []).some((i) => i.toLowerCase().includes(needle)))
  );
  return rows.sort((a, b) => a.title.localeCompare(b.title));
};

/* Chapters shown as tabs: All, every named one, and Other only when used. */
export const tabsFor = (recipes) => [
  ALL,
  ...CATEGORIES.filter((c) => c !== "Other" || recipes.some((r) => (r.category || "Other") === "Other")),
];

/* The form's fields -> recipe_save's service data. */
export const formData = (f) => ({
  ...(f.id ? { id: f.id } : {}),
  title: (f.title || "").trim(),
  ingredients: parseLines(f.ingredients),
  steps: parseLines(f.steps),
  source: (f.source || "").trim(),
  category: f.category || "Other",
  image: (f.image || "").trim(),
});

/* "https://www.site.com/x (note)" -> { url, host }; plain text -> { text }. */
export const sourceOf = (source) => {
  const url = (String(source || "").match(/https?:\/\/[^\s)]+/) || [])[0];
  if (!url) return { text: String(source || "").trim() };
  try {
    return { url, host: new URL(url).hostname.replace(/^www\./, "") };
  } catch {
    return { text: source };
  }
};

const blankForm = (category) => ({ id: null, title: "", ingredients: "", steps: "", source: "", category, image: "" });
/* A photo that fails to load hides itself rather than showing a broken icon. */
const hideBroken = (e) => (e.target.style.display = "none");
const prettyDate = (iso) => {
  const d = new Date(`${iso}T12:00:00`);
  return isNaN(d) ? iso : d.toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" });
};

const FONTS =
  "https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400;1,9..144,500&display=swap";

class HubbubbRecipes extends LitElement {
  static properties = {
    hass: { attribute: false },
    narrow: { type: Boolean },
    _recipes: { state: true },
    _q: { state: true },
    _tab: { state: true },
    _sel: { state: true },
    _form: { state: true },
    _err: { state: true },
    _busy: { state: true },
    _confirm: { state: true },
    _find: { state: true },
    _got: { state: true },
  };

  constructor() {
    super();
    this._recipes = [];
    this._q = "";
    this._tab = ALL;
    this._sel = null; // selected recipe id
    this._form = null; // open form, or null
    this._err = "";
    this._busy = false;
    this._confirm = false;
    this._find = null; // { q, results, open, category } while looking online, or null
    this._got = new Set(); // ingredients ticked off on the open recipe
  }

  connectedCallback() {
    super.connectedCallback();
    // Web fonts register on the document; the shadow root then sees them.
    if (!document.getElementById("hubbubb-cookbook-fonts")) {
      const link = Object.assign(document.createElement("link"), { id: "hubbubb-cookbook-fonts", rel: "stylesheet", href: FONTS });
      document.head.appendChild(link);
    }
    // Reload when the tab or app comes back to the front, so a recipe Jarvis
    // saved by voice shows up without a manual refresh.
    this._onVisible = () => document.visibilityState === "visible" && this._load();
    document.addEventListener("visibilitychange", this._onVisible);
    // ...and the moment the cookbook changes, whoever changed it.
    this._unsub = this.hass.connection.subscribeEvents(() => this._load(), "hubbubb_home_recipes");
    this._load();
  }

  disconnectedCallback() {
    document.removeEventListener("visibilitychange", this._onVisible);
    this._unsub?.then((u) => u()).catch(() => {});
    super.disconnectedCallback();
  }

  updated() {
    this.toggleAttribute("dark", !!this.hass?.themes?.darkMode);
  }

  async _call(service, data = {}) {
    const res = await this.hass.callWS({
      type: "call_service",
      domain: "hubbubb_home",
      service,
      service_data: data,
      return_response: true,
    });
    return res?.response || {};
  }

  async _try(fn) {
    this._busy = true;
    this._err = "";
    try {
      return await fn();
    } catch (e) {
      this._err = e?.message || String(e);
      return undefined;
    } finally {
      this._busy = false;
    }
  }

  async _load() {
    const res = await this._try(() => this._call("recipe_list"));
    if (res) this._recipes = res.recipes || [];
  }

  get _current() {
    return this._recipes.find((r) => r.id === this._sel) || null;
  }

  /* The tab a new recipe defaults to: the open chapter, else Mains. */
  get _newCategory() {
    return this._tab === ALL ? "Mains" : this._tab;
  }

  _pageOf(r) {
    return filterRecipes(this._recipes, "").indexOf(r) + 1;
  }

  _close() {
    this._sel = null;
    this._form = null;
    this._find = null;
  }

  _pickTab(tab) {
    this._tab = tab;
    this._q = "";
    // On a phone, bring a tab half off the edge fully into view.
    this.updateComplete.then(() =>
      this.renderRoot.querySelector(".tab.on")?.scrollIntoView({ inline: "nearest", block: "nearest", behavior: "smooth" })
    );
    if (this.narrow) this._close();
  }

  _open(r) {
    this._sel = r.id;
    this._form = null;
    this._find = null;
    this._confirm = false;
    this._got = new Set();
    this.renderRoot.querySelector(".right")?.scrollIntoView?.({ block: "nearest" });
  }

  _edit(r) {
    this._form = r
      ? {
          id: r.id,
          title: r.title,
          ingredients: r.ingredients.join("\n"),
          steps: r.steps.join("\n"),
          source: r.source,
          category: r.category || "Other",
          image: r.image || "",
        }
      : blankForm(this._newCategory);
    this._find = null;
    this._confirm = false;
  }

  _tick(i) {
    const got = new Set(this._got);
    got.has(i) ? got.delete(i) : got.add(i);
    this._got = got;
  }

  async _search() {
    const q = this._find.q.trim();
    if (!q) return;
    this._find = { ...this._find, results: null, open: null };
    const res = await this._try(() => this._call("recipe_web", { query: q }));
    if (this._find) this._find = { ...this._find, results: res?.recipes || [], searched: res ? q : "" };
  }

  async _add(r) {
    const { title, ingredients, steps, source, image } = r;
    const category = this._find.category;
    const res = await this._try(() => this._call("recipe_save", { title, ingredients, steps, source, category, image }));
    if (!res) return;
    await this._load();
    this._find = null;
    this._sel = res.recipe.id;
  }

  async _save() {
    const data = formData(this._form);
    if (!data.title) return (this._err = "Give it a title.");
    const res = await this._try(() => this._call("recipe_save", data));
    if (!res) return;
    await this._load();
    this._sel = res.recipe.id;
    this._form = null;
  }

  async _delete(r) {
    if (!this._confirm) return (this._confirm = true);
    const res = await this._try(() => this._call("recipe_delete", { id: r.id }));
    if (!res) return;
    this._sel = null;
    this._confirm = false;
    await this._load();
  }

  _set(field) {
    return (e) => (this._form = { ...this._form, [field]: e.target.value });
  }

  render() {
    const tabs = tabsFor(this._recipes);
    const hue = TAB_HUE[this._tab];
    // Narrow screens show one page: the contents, or whatever is open.
    const open = this._current || this._form || this._find;
    const showLeft = !this.narrow || !open;
    const showRight = !this.narrow || open;
    return html`
      <div class="bar">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        ${this.narrow && open
          ? html`<button class="back" aria-label="Back to contents" @click=${() => this._close()}>‹</button>`
          : this.narrow
          ? nothing
          : html`<div class="title">Cookbook</div>`}
        <label class="search">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 0 4 11.6l4.2 4.2 1.4-1.4-4.2-4.2A6.5 6.5 0 0 0 10.5 4Zm0 2a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Z" /></svg>
          <input
            type="search"
            placeholder="Search every recipe or ingredient…"
            aria-label="Search the whole cookbook"
            .value=${this._q}
            @input=${(e) => {
              this._q = e.target.value;
              if (this.narrow) this._close(); // show the results page
            }}
            @keydown=${(e) => e.key === "Escape" && (this._q = "")}
          />
        </label>
        <button
          class="add"
          aria-label="Add a recipe"
          ?disabled=${this._busy}
          @click=${() => {
            this._form = null;
            this._sel = null;
            this._find = { q: "", results: [], open: null, category: this._newCategory };
          }}
        >
          +<span class="wide"> Add a recipe</span>
        </button>
      </div>
      ${this._err
        ? html`<div class="err" role="alert" @click=${() => (this._err = "")}>${this._err}<span class="x">dismiss</span></div>`
        : nothing}
      <div class="desk">
        <nav class="tabs" role="tablist" aria-label="Chapters">
          ${tabs.map((t) => {
            const n = t === ALL ? this._recipes.length : this._recipes.filter((r) => (r.category || "Other") === t).length;
            return html`<button
              role="tab"
              class="tab ${t === this._tab ? "on" : ""} ${n ? "" : "none"}"
              style="--hue:${TAB_HUE[t]}"
              aria-selected=${t === this._tab}
              @click=${() => this._pickTab(t)}
            >
              ${t}<span class="n">${n}</span>
            </button>`;
          })}
        </nav>
        <div class="book ${this.narrow ? "single" : ""}" style="--hue:${hue}">
          ${showLeft ? html`<section class="page left">${this._renderContents()}</section>` : nothing}
          ${showRight
            ? html`<section class="page right">
                ${this._find
                  ? this._renderFind()
                  : this._form
                  ? this._renderForm()
                  : this._current
                  ? this._renderRecipe(this._current)
                  : this._renderTitlePage()}
              </section>`
            : nothing}
        </div>
      </div>
    `;
  }

  _renderContents() {
    // A search always covers the whole book, whichever chapter is open.
    const searching = !!this._q.trim();
    const all = searching || this._tab === ALL;
    const rows = filterRecipes(this._recipes, this._q, searching ? ALL : this._tab);
    const total = searching ? rows.length : all ? this._recipes.length : rows.length;
    return html`
      <div class="kicker">${searching ? "Searching the whole book" : all ? "The whole book" : "Chapter"}</div>
      <h2 class="chapter">${searching ? "Results" : all ? "Contents" : this._tab}</h2>
      <div class="count">
        ${searching
          ? html`${total} ${total === 1 ? "match" : "matches"} for “${this._q.trim()}” ·
              <button class="clear" @click=${() => (this._q = "")}>clear</button>`
          : html`${total} ${total === 1 ? "recipe" : "recipes"}`}
      </div>
      <div class="toc">
        ${rows.length
          ? rows.map(
              (r) => html`<button class="entry ${r.id === this._sel ? "on" : ""}" @click=${() => this._open(r)}>
                <span class="thumb" style="--hue:${TAB_HUE[r.category || "Other"]}" aria-hidden="true">
                  ${r.image ? html`<img src=${r.image} alt="" loading="lazy" referrerpolicy="no-referrer" @error=${hideBroken} />` : nothing}
                </span>
                <span class="text"><span class="line">
                  <span class="name">${r.title}</span>
                  <span class="dots" aria-hidden="true"></span>
                  <span class="pg">${this._pageOf(r)}</span>
                </span>
                <span class="sub">
                  ${all ? html`<span class="chip" style="--hue:${TAB_HUE[r.category || "Other"]}">${r.category || "Other"}</span>` : nothing}
                  ${r.ingredients.length} ingredients · ${r.steps.length} steps
                </span></span>
              </button>`
            )
          : html`<div class="empty">
              ${this._q
                ? "Nothing on these pages matches."
                : this._recipes.length
                ? html`No ${this._tab.toLowerCase()} yet.<br /><span>Use “Add a recipe” to start this chapter.</span>`
                : html`An empty book.<br /><span>Add a recipe, or ask the house for a dish and say yes when it offers to save it.</span>`}
            </div>`}
      </div>
    `;
  }

  _renderTitlePage() {
    const chapters = new Set(this._recipes.map((r) => r.category || "Other")).size;
    return html`
      <div class="titlepage">
        <div class="orn big" aria-hidden="true">❦</div>
        <h1>${this._tab === ALL ? "The House Cookbook" : this._tab}</h1>
        <div class="rule-orn" aria-hidden="true"><span></span>✦<span></span></div>
        <p>
          ${this._recipes.length} recipes${this._tab === ALL ? html` across ${chapters} ${chapters === 1 ? "chapter" : "chapters"}` : nothing}
        </p>
        <p class="hint">Choose a recipe from the contents.</p>
      </div>
    `;
  }

  _renderRecipe(r) {
    const src = sourceOf(r.source);
    const cat = r.category || "Other";
    return html`
      <article class="recipe" style="--hue:${TAB_HUE[cat]}">
        ${r.image
          ? html`<figure class="photo">
              <img src=${r.image} alt=${r.title} referrerpolicy="no-referrer" @error=${(e) => (e.target.parentElement.style.display = "none")} />
            </figure>`
          : nothing}
        <div class="top">
          <button class="kicker link" @click=${() => (this._tab = cat)}>${cat}</button>
          <div class="tools">
            <button ?disabled=${this._busy} @click=${() => this._edit(r)}>Edit</button>
            <button class="danger" ?disabled=${this._busy} @click=${() => this._delete(r)}>
              ${this._confirm ? "Really delete?" : "Delete"}
            </button>
          </div>
        </div>
        <h1>${r.title}</h1>
        <div class="byline">
          ${src.url
            ? html`from <a href=${src.url} target="_blank" rel="noopener" title=${r.source}>${src.host}</a> · `
            : src.text
            ? html`${src.text} · `
            : nothing}added ${prettyDate(r.created)}
        </div>
        <div class="rule-orn" aria-hidden="true"><span></span>❦<span></span></div>
        <div class="cols">
          <section class="ingredients">
            <h3>Ingredients</h3>
            <ul>
              ${r.ingredients.map(
                (i, n) => html`<li>
                  <label class=${this._got.has(n) ? "got" : ""}>
                    <input type="checkbox" .checked=${this._got.has(n)} @change=${() => this._tick(n)} />
                    <span class="box" aria-hidden="true"></span>
                    <span>${i}</span>
                  </label>
                </li>`
              )}
            </ul>
          </section>
          <section class="method">
            <h3>Method</h3>
            <ol>
              ${r.steps.map((s) => html`<li><p>${s}</p></li>`)}
            </ol>
          </section>
        </div>
        <div class="folio">— ${this._pageOf(r)} —</div>
      </article>
    `;
  }

  _renderFind() {
    const f = this._find;
    return html`
      <div class="kicker">A new page</div>
      <h1 class="h-sm">What would you like to make?</h1>
      <form class="find" @submit=${(e) => { e.preventDefault(); this._search(); }}>
        <input
          autofocus
          placeholder="e.g. lemon cheesecake cookies"
          aria-label="Dish to look for"
          .value=${f.q}
          @input=${(e) => (this._find = { ...this._find, q: e.target.value })}
        />
        <button class="primary" ?disabled=${this._busy || !f.q.trim()}>Find</button>
      </form>
      <div class="findopts">
        <label>File under
          <select @change=${(e) => (this._find = { ...this._find, category: e.target.value })}>
            ${CATEGORIES.map((c) => html`<option ?selected=${c === f.category}>${c}</option>`)}
          </select>
        </label>
        <span>or <a href="#" @click=${(e) => { e.preventDefault(); this._edit(null); }}>write one in by hand</a></span>
      </div>
      ${f.results === null
        ? html`<div class="empty">Leafing through recipes…</div>`
        : f.results.map(
            (r, i) => html`
              <div class="hit">
                ${r.image ? html`<img src=${r.image} alt="" loading="lazy" referrerpolicy="no-referrer" />` : nothing}
                <div class="body">
                  <div class="name">${r.title}</div>
                  <div class="sub">
                    ${[r.site, r.time, r.serves && `serves ${r.serves}`, r.rating && `★ ${r.rating}${r.reviews ? ` (${r.reviews})` : ""}`]
                      .filter(Boolean)
                      .join(" · ")}
                  </div>
                  <div class="sub">${r.ingredients.length} ingredients · ${r.steps.length} steps</div>
                  <div class="tools">
                    <button class="primary" ?disabled=${this._busy} @click=${() => this._add(r)}>Add to ${f.category}</button>
                    <button @click=${() => (this._find = { ...f, open: f.open === i ? null : i })}>${f.open === i ? "Hide" : "Preview"}</button>
                    <a href=${r.source} target="_blank" rel="noopener">Open page</a>
                  </div>
                  ${f.open === i
                    ? html`<h3>Ingredients</h3>
                        <ul class="plain">${r.ingredients.map((x) => html`<li>${x}</li>`)}</ul>
                        <h3>Method</h3>
                        <ol class="plain">${r.steps.map((x) => html`<li>${x}</li>`)}</ol>`
                    : nothing}
                </div>
              </div>
            `
          )}
      ${f.searched && f.results && !f.results.length
        ? html`<div class="empty">No recipes found for “${f.searched}”. Try different words.</div>`
        : nothing}
    `;
  }

  _renderForm() {
    const f = this._form;
    return html`
      <div class="kicker">${f.id ? "Revising" : "A new page"}</div>
      <h1 class="h-sm">${f.id ? f.title || "Edit recipe" : "Write a recipe"}</h1>
      <div class="form">
        <label>Title<input .value=${f.title} @input=${this._set("title")} /></label>
        <div class="pair">
          <label>Chapter
            <select @change=${this._set("category")}>
              ${CATEGORIES.map((c) => html`<option ?selected=${c === f.category}>${c}</option>`)}
            </select>
          </label>
          <label>Source<input .value=${f.source} placeholder="URL or where it came from" @input=${this._set("source")} /></label>
        </div>
        <label>Photo <span class="hint">link to a picture</span>
          <input .value=${f.image} placeholder="https://…/photo.jpg" @input=${this._set("image")} />
        </label>
        ${f.image ? html`<img class="formpic" src=${f.image} alt="" referrerpolicy="no-referrer" @error=${hideBroken} />` : nothing}
        <label>Ingredients <span class="hint">one per line</span>
          <textarea class="lined" rows="8" .value=${f.ingredients} @input=${this._set("ingredients")}></textarea>
        </label>
        <label>Method <span class="hint">one step per line</span>
          <textarea class="lined" rows="10" .value=${f.steps} @input=${this._set("steps")}></textarea>
        </label>
        <div class="tools">
          <button class="primary" ?disabled=${this._busy} @click=${() => this._save()}>Save to the book</button>
          <button ?disabled=${this._busy} @click=${() => (this._form = null)}>Cancel</button>
        </div>
      </div>
    `;
  }

  static styles = css`
    :host {
      --desk: #e7ddcc;
      --desk-2: #ddd1bc;
      --paper: #fcf8f0;
      --paper-2: #f6efe2;
      --edge: #e4d8c3;
      --ink: #2e2620;
      --ink-soft: #75685a;
      --rule: #dccfb8;
      --accent: #a4452c;
      --shadow: rgba(60, 40, 20, 0.18);
      --tint: 100%; /* chapter colours used as text; dark pages lighten them */
      --serif: "EB Garamond", "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif;
      --display: "Fraunces", "Iowan Old Style", Georgia, serif;
      display: block;
      height: 100%;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
      color: var(--ink);
      background: var(--desk);
      font-family: var(--serif);
      font-size: 17px;
      line-height: 1.5;
    }
    :host([dark]) {
      --desk: #1b1612;
      --desk-2: #120e0b;
      --paper: #2a231d;
      --paper-2: #241e19;
      --edge: #191410;
      --ink: #efe5d4;
      --ink-soft: #b1a28f;
      --rule: #4a3f34;
      --accent: #e08a68;
      --shadow: rgba(0, 0, 0, 0.5);
      --tint: 58%;
    }
    button { font: inherit; color: inherit; }
    a { color: var(--accent); }

    /* ---- header ---- */
    .bar {
      display: flex;
      align-items: center;
      gap: 8px;
      height: 56px;
      padding: 0 12px;
      color: var(--ink);
      position: sticky;
      top: 0;
      z-index: 3;
      background: var(--desk);
    }
    .title {
      font-family: var(--display);
      font-style: italic;
      font-size: 24px;
      letter-spacing: 0.01em;
      min-width: 160px;
    }
    .bar .back {
      text-align: left;
      font-size: 26px !important;
      line-height: 1;
      background: none;
      border: 0;
      font-size: 17px;
      cursor: pointer;
      padding: 6px 4px;
    }
    .bar .search {
      flex: 0 1 460px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 0 14px;
      height: 38px;
      border-radius: 999px;
      background: var(--paper);
      border: 1px solid var(--rule);
      box-shadow: inset 0 1px 2px rgba(60, 40, 20, 0.06);
      cursor: text;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .bar .search:focus-within { border-color: var(--accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 18%, transparent); }
    .bar .search svg { width: 18px; height: 18px; fill: var(--ink-soft); flex: none; }
    .bar .search input {
      flex: 1;
      min-width: 0;
      border: 0;
      background: none;
      color: var(--ink);
      font: inherit;
      font-size: 16px;
      font-style: italic;
      outline: none;
    }
    .title { flex: 0 0 auto; }
    @media (max-width: 760px) {
      .bar .search { flex: 1; }
      .bar .wide { display: none; }
      .bar .add { padding: 8px 14px; }
    }
    .bar .add {
      background: var(--accent);
      color: #fff8ee;
      border: 0;
      border-radius: 999px;
      padding: 8px 16px;
      font-size: 15px;
      font-weight: 500;
      cursor: pointer;
      box-shadow: 0 2px 6px var(--shadow);
      transition: transform 0.15s ease, box-shadow 0.15s ease;
    }
    .bar .add:hover { transform: translateY(-1px); box-shadow: 0 4px 10px var(--shadow); }
    .err {
      margin: 0 auto 8px;
      max-width: 1180px;
      padding: 10px 14px;
      border-radius: 8px;
      background: rgba(219, 68, 55, 0.14);
      color: #c0392b;
      cursor: pointer;
      display: flex;
      justify-content: space-between;
      gap: 12px;
      box-sizing: border-box;
    }
    .err .x { opacity: 0.7; font-size: 13px; white-space: nowrap; }

    /* ---- the book ---- */
    .desk { max-width: 1180px; margin: 0 auto; padding: 8px 20px 40px; box-sizing: border-box; }
    /* Tabs share one bottom edge; the open one stands taller. Nothing
       pokes past the strip, so on a phone it scrolls sideways only. */
    .tabs {
      display: flex;
      align-items: flex-end;
      gap: 4px;
      padding: 6px 18px 0;
      overflow-x: auto;
      overflow-y: hidden;
      overscroll-behavior-x: contain;
      scrollbar-width: none;
      position: relative;
      z-index: 1;
    }
    .tabs::-webkit-scrollbar { display: none; }
    .tab {
      flex: none;
      border: 0;
      cursor: pointer;
      padding: 8px 16px;
      border-radius: 10px 10px 0 0;
      background: color-mix(in srgb, var(--hue) 94%, var(--paper));
      color: #fffaf2;
      font-family: var(--display);
      font-size: 15px;
      letter-spacing: 0.02em;
      transition: padding 0.18s ease, background 0.18s ease;
      box-shadow: inset 0 -6px 8px -6px rgba(0, 0, 0, 0.25);
    }
    .tab:hover { padding-top: 10px; }
    .tab.on { padding-top: 12px; background: var(--hue); box-shadow: 0 -2px 6px var(--shadow); }
    .tab .n {
      font-family: var(--serif);
      font-size: 12px;
      margin-left: 7px;
      opacity: 0.85;
      font-variant-numeric: oldstyle-nums;
    }
    .book {
      position: relative;
      display: grid;
      grid-template-columns: minmax(280px, 5fr) minmax(0, 7fr);
      border-top: 5px solid var(--hue);
      border-radius: 4px 4px 6px 6px;
      background: var(--paper);
      min-height: 640px;
      /* stacked page edges along the bottom, then the cast shadow */
      box-shadow:
        0 1px 0 var(--edge),
        0 3px 0 -1px var(--paper-2),
        0 4px 0 -1px var(--edge),
        0 6px 0 -2px var(--paper-2),
        0 7px 0 -2px var(--edge),
        0 18px 40px -8px var(--shadow);
      transition: border-color 0.2s ease;
    }
    .book.single { grid-template-columns: minmax(0, 1fr); min-height: 0; }
    .page { padding: 36px 44px 48px; min-width: 0; box-sizing: border-box; }
    .left {
      background: linear-gradient(to left, rgba(80, 50, 20, 0.1), transparent 40px), var(--paper);
      border-right: 1px solid var(--rule);
    }
    .right { background: linear-gradient(to right, rgba(80, 50, 20, 0.12), transparent 48px), var(--paper); }
    .single .left, .single .right { background: var(--paper); border-right: 0; }
    @media (max-width: 760px) {
      .desk { padding: 4px 10px 28px; }
      /* fade the cut-off end so it reads as "more this way" */
      .tabs {
        padding: 6px 6px 0;
        -webkit-mask-image: linear-gradient(to right, #000 85%, transparent);
        mask-image: linear-gradient(to right, #000 85%, transparent);
      }
      .page { padding: 24px 20px 32px; }
      .tab { padding: 7px 12px; font-size: 14px; }
      .tab.on { padding-top: 10px; }
    }

    /* ---- shared type ---- */
    .kicker {
      font-variant: small-caps;
      letter-spacing: 0.12em;
      font-size: 15px;
      color: color-mix(in srgb, var(--hue, var(--accent)) var(--tint), #fff);
      text-transform: lowercase;
    }
    .kicker.link { background: none; border: 0; padding: 0; cursor: pointer; }
    .kicker.link:hover { text-decoration: underline; }
    h1, h2 {
      font-family: var(--display);
      font-weight: 400;
      font-style: italic;
      margin: 0;
      line-height: 1.1;
      font-variation-settings: "SOFT" 50;
    }
    h1 { font-size: clamp(32px, 4.2vw, 48px); margin: 6px 0 10px; text-wrap: balance; }
    h1.h-sm { font-size: clamp(26px, 3vw, 34px); }
    h2.chapter { font-size: 40px; margin-top: 2px; }
    h3 {
      font-variant: small-caps;
      text-transform: lowercase;
      letter-spacing: 0.14em;
      font-weight: 600;
      font-size: 16px;
      margin: 0 0 12px;
      color: var(--ink-soft);
    }
    .count { color: var(--ink-soft); font-style: italic; margin: 4px 0 18px; }
    .empty { color: var(--ink-soft); font-style: italic; padding: 28px 8px; text-align: center; }
    .empty span { font-size: 15px; }
    .rule-orn {
      display: flex;
      align-items: center;
      gap: 14px;
      color: color-mix(in srgb, var(--hue, var(--accent)) var(--tint), #fff);
      margin: 18px 0 26px;
      font-size: 18px;
    }
    .rule-orn span { flex: 1; height: 1px; background: var(--rule); }

    /* ---- contents page ---- */
    .count .clear {
      background: none;
      border: 0;
      padding: 0;
      color: var(--accent);
      font-style: italic;
      cursor: pointer;
      text-decoration: underline;
      text-underline-offset: 3px;
    }
    .entry { display: flex; gap: 12px; align-items: center; }
    .entry .text { display: block; flex: 1; min-width: 0; }
    /* the photo, or a tinted tile with the chapter's ornament when there is none */
    .thumb {
      flex: none;
      position: relative;
      width: 48px;
      height: 48px;
      border-radius: 6px;
      overflow: hidden;
      display: grid;
      place-items: center;
      background: color-mix(in srgb, var(--hue) 14%, var(--paper));
      color: color-mix(in srgb, color-mix(in srgb, var(--hue) var(--tint), #fff) 70%, var(--paper));
      font-size: 20px;
    }
    .thumb::before { content: "❦"; }
    .thumb img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .toc { display: flex; flex-direction: column; }
    .entry {
      text-align: left;
      background: none;
      border: 0;
      padding: 9px 10px;
      margin: 0 -10px;
      width: calc(100% + 20px);
      border-radius: 6px;
      cursor: pointer;
      transition: background 0.15s ease;
    }
    .entry:hover { background: color-mix(in srgb, var(--hue) 8%, transparent); }
    .entry.on { background: color-mix(in srgb, var(--hue) 14%, transparent); }
    .entry .line { display: flex; align-items: baseline; gap: 6px; }
    .entry .name { font-size: 18px; line-height: 1.3; }
    .entry.on .name { font-weight: 500; }
    .entry .dots {
      flex: 1;
      min-width: 16px;
      border-bottom: 2px dotted var(--rule);
      transform: translateY(-4px);
    }
    .entry .pg { font-variant-numeric: oldstyle-nums; color: var(--ink-soft); }
    .entry .sub { display: block; font-size: 13.5px; color: var(--ink-soft); font-style: italic; margin-top: 1px; }
    .chip {
      font-style: normal;
      font-variant: small-caps;
      text-transform: lowercase;
      letter-spacing: 0.08em;
      color: color-mix(in srgb, var(--hue, var(--accent)) var(--tint), #fff);
      margin-right: 6px;
    }

    /* ---- title page ---- */
    .titlepage {
      min-height: 520px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      color: var(--ink);
    }
    .titlepage .rule-orn { width: 220px; margin: 14px 0; }
    .titlepage p { margin: 4px 0; font-style: italic; color: var(--ink-soft); }
    .titlepage .hint { font-size: 15px; margin-top: 18px; }
    .orn.big { font-size: 56px; color: color-mix(in srgb, var(--hue, var(--accent)) var(--tint), #fff); line-height: 1; margin-bottom: 14px; }

    /* ---- a recipe ---- */
    .recipe { animation: turn 0.35s ease; }
    .photo {
      margin: 0 0 22px;
      padding: 8px;
      background: #fffdf8;
      box-shadow: 0 2px 10px var(--shadow);
      transform: rotate(-0.6deg);
      position: relative;
    }
    /* a strip of tape holding the photo to the page */
    .photo::before {
      content: "";
      position: absolute;
      top: -12px;
      left: 50%;
      width: 110px;
      height: 26px;
      transform: translateX(-50%) rotate(2deg);
      background: color-mix(in srgb, var(--hue) 30%, rgba(255, 250, 235, 0.75));
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
    }
    .photo img { display: block; width: 100%; aspect-ratio: 16 / 9; max-height: 360px; object-fit: cover; }
    :host([dark]) .photo { background: #3a322a; }
    .formpic { display: block; margin-top: 10px; max-width: 220px; max-height: 140px; object-fit: cover; border-radius: 6px; }
    @keyframes turn {
      from { opacity: 0; transform: translateX(10px); }
      to { opacity: 1; transform: none; }
    }
    @media (prefers-reduced-motion: reduce) { .recipe { animation: none; } }
    .top { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
    .tools { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
    .tools button, .tools a {
      background: none;
      border: 1px solid transparent;
      border-radius: 999px;
      padding: 4px 12px;
      cursor: pointer;
      font-size: 15px;
      color: var(--ink-soft);
      text-decoration: none;
    }
    .tools button:hover, .tools a:hover { border-color: var(--rule); color: var(--ink); }
    .tools .danger { color: #b3402e; }
    .tools .primary, .find .primary {
      background: var(--accent);
      color: #fff8ee;
      border-color: transparent;
      padding: 7px 18px;
    }
    .tools .primary:hover { color: #fff8ee; filter: brightness(1.06); }
    button:disabled { opacity: 0.5; cursor: default; }
    .byline { font-style: italic; color: var(--ink-soft); }
    .byline a { text-decoration-thickness: 1px; text-underline-offset: 3px; }
    .cols { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); gap: 40px; }
    @media (max-width: 1000px) { .cols { grid-template-columns: minmax(0, 1fr); gap: 28px; } }
    .ingredients ul { list-style: none; margin: 0; padding: 0; }
    .ingredients li + li { border-top: 1px dashed var(--rule); }
    .ingredients label { display: flex; gap: 10px; align-items: baseline; padding: 6px 0; cursor: pointer; }
    .ingredients input { position: absolute; opacity: 0; pointer-events: none; }
    .ingredients .box {
      flex: none;
      width: 13px;
      height: 13px;
      border: 1.5px solid color-mix(in srgb, var(--hue, var(--accent)) var(--tint), #fff);
      border-radius: 50%;
      transform: translateY(1px);
      transition: background 0.15s ease;
    }
    .ingredients input:focus-visible + .box { outline: 2px solid var(--hue); outline-offset: 2px; }
    .ingredients .got .box { background: color-mix(in srgb, var(--hue, var(--accent)) var(--tint), #fff); }
    .ingredients .got span:last-child { text-decoration: line-through; color: var(--ink-soft); }
    .method ol { list-style: none; counter-reset: step; margin: 0; padding: 0; }
    .method li {
      counter-increment: step;
      display: grid;
      grid-template-columns: 40px minmax(0, 1fr);
      margin-bottom: 14px;
    }
    .method li::before {
      content: counter(step);
      font-family: var(--display);
      font-style: italic;
      font-size: 28px;
      line-height: 1;
      color: color-mix(in srgb, var(--hue, var(--accent)) var(--tint), #fff);
    }
    .method p { margin: 0; }
    .folio { text-align: center; color: var(--ink-soft); font-variant-numeric: oldstyle-nums; margin-top: 36px; font-size: 15px; }

    /* ---- find online + the form ---- */
    .find { display: flex; gap: 8px; margin: 12px 0 6px; }
    .find input, .form input, .form select, .findopts select, .form textarea {
      font: inherit;
      color: var(--ink);
      background: var(--paper-2);
      border: 1px solid var(--rule);
      border-radius: 8px;
      padding: 8px 12px;
      box-sizing: border-box;
      outline: none;
    }
    .find input { flex: 1; min-width: 0; }
    .find input:focus, .form input:focus, .form textarea:focus, .form select:focus { border-color: var(--accent); }
    .find .primary { border: 0; border-radius: 999px; cursor: pointer; padding: 8px 20px; }
    .findopts { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px 16px; align-items: center; color: var(--ink-soft); font-style: italic; margin-bottom: 10px; }
    .findopts select { margin-left: 6px; font-style: normal; padding: 4px 8px; }
    .hit {
      display: flex;
      gap: 18px;
      margin-top: 18px;
      padding-top: 18px;
      border-top: 1px solid var(--rule);
      align-items: flex-start;
    }
    .hit img {
      width: 120px;
      height: 120px;
      object-fit: cover;
      flex: none;
      padding: 6px 6px 16px;
      background: #fffdf8;
      box-shadow: 0 3px 8px var(--shadow);
      transform: rotate(-1.5deg);
    }
    .hit .body { flex: 1; min-width: 0; }
    .hit .name { font-family: var(--display); font-size: 21px; line-height: 1.2; }
    .hit .sub { font-size: 14px; color: var(--ink-soft); font-style: italic; }
    .hit .tools { margin: 10px 0 0 -12px; }
    .hit h3 { margin-top: 16px; }
    .plain { margin: 0; padding-left: 22px; }
    @media (max-width: 500px) {
      .hit { flex-direction: column; }
      .hit img { width: calc(100% - 12px); height: 180px; }
    }
    .form label { display: block; margin: 14px 0 0; color: var(--ink-soft); font-size: 15px; }
    .form input, .form select, .form textarea { display: block; width: 100%; margin-top: 4px; font-size: 16px; }
    .form .pair { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); gap: 12px; }
    @media (max-width: 600px) { .form .pair { grid-template-columns: minmax(0, 1fr); } }
    .hint { font-style: italic; opacity: 0.8; }
    textarea.lined {
      line-height: 28px;
      padding: 0 12px;
      background:
        repeating-linear-gradient(transparent 0 27px, var(--rule) 27px 28px) local,
        var(--paper-2);
      resize: vertical;
    }
    .form .tools { margin-top: 20px; }
  `;
}

customElements.define("hubbubb-recipes", HubbubbRecipes);
