<template>
  <div class="pp-root" :class="themeClass" :style="rootStyle">
    <div :class="content.wrapInCard !== false ? 'pp-card' : 'pp-bare'">
      <div class="pp-bar">
        <!-- search -->
        <div v-if="content.showSearch !== false" class="pp-search">
          <svg class="pp-svg pp-search__icon" v-bind="svgAttrs"><path :d="ic('search')"></path></svg>
          <input
            class="pp-input pp-search__input" type="text" :value="search"
            :placeholder="content.searchPlaceholder || 'Search projects…'"
            @input="onSearchInput($event.target.value)" @keydown.enter="emitNow"
          />
          <button v-if="search" type="button" class="pp-search__clear" @click="onSearchInput('', true)" aria-label="Clear search">
            <svg class="pp-svg" v-bind="svgAttrs"><path :d="ic('x')"></path></svg>
          </button>
        </div>

        <!-- status -->
        <label v-if="content.showStatus !== false" class="pp-select">
          <svg class="pp-svg pp-select__icon" v-bind="svgAttrs"><path :d="ic('filter')"></path></svg>
          <select class="pp-select__el" :value="status" @change="onStatus($event.target.value)">
            <option value="">{{ content.statusPlaceholder || 'All statuses' }}</option>
            <option v-for="o in statusOpts" :key="o.value" :value="o.value">{{ o.label }}</option>
          </select>
          <svg class="pp-svg pp-select__chev" v-bind="svgAttrs"><path :d="ic('chevron-down')"></path></svg>
        </label>

        <!-- manager -->
        <label v-if="content.showManager !== false" class="pp-select">
          <svg class="pp-svg pp-select__icon" v-bind="svgAttrs"><path :d="ic('user')"></path></svg>
          <select class="pp-select__el" :value="manager" @change="onManager($event.target.value)">
            <option value="">{{ content.managerPlaceholder || 'All managers' }}</option>
            <option v-for="o in managerOpts" :key="o.value" :value="o.value">{{ o.label }}</option>
          </select>
          <svg class="pp-svg pp-select__chev" v-bind="svgAttrs"><path :d="ic('chevron-down')"></path></svg>
        </label>

        <button v-if="content.showClear !== false && anyActive" type="button" class="pp-clear" @click="clearAll">
          <svg class="pp-svg" v-bind="svgAttrs"><path :d="ic('x')"></path></svg> Clear
        </button>
      </div>
    </div>
  </div>
</template>

<script>
const ICONS = {
  search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35",
  x: "M18 6L6 18M6 6l12 12",
  filter: "M22 3H2l8 9.46V19l4 2v-8.54L22 3z",
  user: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  "chevron-down": "M6 9l6 6 6-6",
};

export default {
  props: { content: { type: Object, required: true }, uid: { type: String, required: false } },
  emits: ["trigger-event"],
  data() {
    return {
      status: this.content.valueStatus || "",
      manager: this.content.valueManager || "",
      search: this.content.valueSearch || "",
      _t: null,
    };
  },
  watch: {
    "content.valueStatus"(v) { this.status = v || ""; },
    "content.valueManager"(v) { this.manager = v || ""; },
    "content.valueSearch"(v) { this.search = v || ""; },
  },
  computed: {
    sourceItems() {
      let raw = this.content.items;
      if (raw && !Array.isArray(raw) && Array.isArray(raw.data)) raw = raw.data;
      return Array.isArray(raw) ? raw : [];
    },
    statusOpts() {
      const explicit = this.mapOpts(this.content.statusOptions);
      if (explicit.length) return explicit;
      const key = this.content.statusKey || "Status";
      const set = [];
      const seen = {};
      this.sourceItems.forEach((it) => {
        const v = String(this.unwrap(it && it[key]) || "").trim();
        if (v && !seen[v.toLowerCase()]) { seen[v.toLowerCase()] = true; set.push(v); }
      });
      set.sort((a, b) => a.localeCompare(b));
      return set.map((v) => ({ label: v, value: v }));
    },
    managerOpts() {
      const explicit = this.mapOpts(this.content.managerOptions);
      if (explicit.length) return explicit;
      const key = this.content.managerKey || "assigned_to_name";
      const split = this.content.splitManagers !== false;
      const set = [];
      const seen = {};
      this.sourceItems.forEach((it) => {
        const raw = it && it[key];
        const tokens = split ? this.tokens(raw) : [String(this.unwrap(raw) || "").trim()];
        tokens.forEach((t) => { const v = String(t || "").trim(); if (v && !seen[v.toLowerCase()]) { seen[v.toLowerCase()] = true; set.push(v); } });
      });
      set.sort((a, b) => a.localeCompare(b));
      return set.map((v) => ({ label: v, value: v }));
    },
    anyActive() { return !!(this.status || this.manager || this.search); },
    svgAttrs() {
      return { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" };
    },
    themeClass() {
      const m = this.content.darkMode || "auto";
      return { "pp-auto": m === "auto", "pp-dark": m === "dark", "pp-light": m === "light" };
    },
    rootStyle() {
      return {
        "--pp-primary": this.content.primaryColor || "#10b981",
        "--pp-accent": this.content.accentColor || "#6366f1",
        "--pp-radius": (this.content.radius != null ? this.content.radius : 16) + "px",
      };
    },
  },
  methods: {
    ic(name) { return ICONS[name] || ""; },
    unwrap(v) { if (Array.isArray(v)) { const l = v.filter((x) => x != null && x !== ""); return l.length ? l[0] : ""; } return v == null ? "" : v; },
    tokens(v) {
      if (Array.isArray(v)) return v.filter((x) => x != null && x !== "").map((x) => String(x).trim());
      return String(v == null ? "" : v).split(/[,;]/).map((s) => s.trim()).filter(Boolean);
    },
    mapOpts(arr) {
      if (!Array.isArray(arr)) return [];
      return arr.map((o) => (o && typeof o === "object") ? { label: String(o.label != null ? o.label : o.value), value: o.value != null ? o.value : o.label } : { label: String(o), value: o }).filter((o) => o.value != null && o.value !== "");
    },
    onStatus(v) { this.status = v; this.emitNow(); },
    onManager(v) { this.manager = v; this.emitNow(); },
    onSearchInput(v, immediate) {
      this.search = v;
      if (this._t) { clearTimeout(this._t); this._t = null; }
      const ms = Number(this.content.searchDebounce);
      if (immediate || !(ms > 0)) { this.emitNow(); return; }
      this._t = setTimeout(() => { this.emitNow(); }, ms);
    },
    emitNow() {
      if (this._t) { clearTimeout(this._t); this._t = null; }
      this.$emit("trigger-event", { name: "filterChange", event: { status: this.status, manager: this.manager, search: this.search } });
    },
    clearAll() {
      this.status = ""; this.manager = ""; this.search = "";
      this.emitNow();
      this.$emit("trigger-event", { name: "clear", event: {} });
    },
  },
};
</script>

<style lang="scss" scoped>
.pp-root {
  --surface: #ffffff; --surface-2: #f7f9fc; --surface-3: #eef2f7; --border: #e4e9f0; --border-strong: #d4dbe6;
  --text: #1f2a37; --text-muted: #64748b; --text-subtle: #94a3b8;
  --shadow: 0 1px 2px rgba(16, 24, 40, 0.04), 0 8px 24px rgba(16, 24, 40, 0.06);
  --shadow-sm: 0 1px 2px rgba(16, 24, 40, 0.06);
  --primary: var(--pp-primary, #10b981); --accent: var(--pp-accent, #6366f1); --radius: var(--pp-radius, 16px);
  box-sizing: border-box; width: 100%; max-width: 100%; container-type: inline-size; color: var(--text);
  font-family: "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  -webkit-font-smoothing: antialiased; font-size: 14px; line-height: 1.45;
}
.pp-root *, .pp-root *::before, .pp-root *::after { box-sizing: border-box; }
@mixin dark {
  --surface: #161f30; --surface-2: #1b2638; --surface-3: #202c40; --border: #28344a; --border-strong: #34425c;
  --text: #e8eef7; --text-muted: #94a3b8; --text-subtle: #64748b;
  --shadow: 0 1px 2px rgba(0, 0, 0, 0.4), 0 12px 28px rgba(0, 0, 0, 0.35);
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.3);
}
.pp-root.pp-dark { @include dark; }
@media (prefers-color-scheme: dark) { .pp-root.pp-auto { @include dark; } }

.pp-card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); box-shadow: var(--shadow); padding: 14px clamp(14px, 2vw, 18px); }
.pp-bar { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }

.pp-input { width: 100%; padding: 0 14px; height: 42px; border-radius: 10px; border: 1px solid var(--border-strong); background: var(--surface); color: var(--text); font-size: 13.5px; font-family: inherit; outline: none; transition: border-color .15s, box-shadow .15s; }
.pp-input:focus { border-color: var(--primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--primary) 16%, transparent); }

.pp-search { position: relative; flex: 1 1 220px; min-width: 180px; }
.pp-search__icon { position: absolute; left: 13px; top: 50%; transform: translateY(-50%); width: 16px; height: 16px; color: var(--text-subtle); pointer-events: none; }
.pp-search__input { padding: 0 38px 0 38px; }
.pp-search__clear { position: absolute; right: 8px; top: 50%; transform: translateY(-50%); display: grid; place-items: center; width: 26px; height: 26px; border: none; background: none; color: var(--text-subtle); cursor: pointer; border-radius: 7px; }
.pp-search__clear:hover { background: var(--surface-2); color: var(--text); }
.pp-search__clear .pp-svg { width: 15px; height: 15px; }

.pp-select { position: relative; display: inline-flex; align-items: center; flex: 0 1 210px; min-width: 168px; }
.pp-select__icon { position: absolute; left: 12px; width: 15px; height: 15px; color: var(--text-subtle); pointer-events: none; }
.pp-select__chev { position: absolute; right: 10px; width: 15px; height: 15px; color: var(--text-subtle); pointer-events: none; }
.pp-select__el { width: 100%; height: 42px; padding: 0 34px 0 34px; border-radius: 10px; border: 1px solid var(--border-strong); background: var(--surface); color: var(--text); font-size: 13.5px; font-family: inherit; outline: none; cursor: pointer; appearance: none; -webkit-appearance: none; -moz-appearance: none; transition: border-color .15s, box-shadow .15s; }
.pp-select__el:focus { border-color: var(--primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--primary) 16%, transparent); }

.pp-clear { display: inline-flex; align-items: center; gap: 6px; height: 42px; padding: 0 14px; border-radius: 10px; border: 1px solid var(--border-strong); background: var(--surface); color: var(--text-muted); font-size: 12.5px; font-weight: 600; cursor: pointer; font-family: inherit; transition: background .15s, color .15s, border-color .15s; }
.pp-clear:hover { background: var(--surface-2); color: var(--text); border-color: var(--primary); }
.pp-clear .pp-svg { width: 15px; height: 15px; }
.pp-svg { display: block; }

@container (max-width: 560px) {
  .pp-search, .pp-select { flex: 1 1 100%; min-width: 0; }
}
</style>
