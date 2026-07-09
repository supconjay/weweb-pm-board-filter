export default {
  editor: { label: { en: "Filter Bar" } },
  triggerEvents: [
    // Fires on ANY change. Wire this to set your page variables (pmStatus,
    // pmManager, pmSearch), then bind those to every bucket's filter inputs.
    { name: "filterChange", label: { en: "On filter change" }, event: { status: "", manager: "", search: "" } },
    { name: "clear", label: { en: "On clear" }, event: {} },
  ],
  properties: {
    // ---- option source ----
    // Bind your projects collection here; Status + Manager options are derived
    // from it automatically. Accepts an array or a WeWeb collection.
    items: {
      label: { en: "Source list (for options)" }, type: "Array", bindable: true,
      defaultValue: [
        { "Status": "In-Progress", "assigned_to_name": "AJ Burns, Erik Kaminski" },
        { "Status": "Sold Scheduled", "assigned_to_name": "James Sanzone" },
        { "Status": "Sold Unscheduled", "assigned_to_name": "Joey Robinson" },
        { "Status": "Sold Unscheduled", "assigned_to_name": "Grady Pearson Jr." },
      ],
    },
    statusKey: { label: { en: "Field: status" }, type: "Text", defaultValue: "Status", bindable: true, section: "settings" },
    managerKey: { label: { en: "Field: project manager" }, type: "Text", defaultValue: "assigned_to_name", bindable: true, section: "settings" },
    splitManagers: { label: { en: "Split 'A, B' managers into separate options" }, type: "OnOff", defaultValue: true, bindable: true, section: "settings" },
    // Optional explicit options (array of strings or {label,value}); overrides derived.
    statusOptions: { label: { en: "Status options (blank = auto)" }, type: "Array", bindable: true, section: "settings", defaultValue: [] },
    managerOptions: { label: { en: "Manager options (blank = auto)" }, type: "Array", bindable: true, section: "settings", defaultValue: [] },

    // ---- controls ----
    showStatus: { label: { en: "Show status filter" }, type: "OnOff", defaultValue: true, bindable: true },
    statusPlaceholder: { label: { en: "Status placeholder" }, type: "Text", defaultValue: "All statuses", bindable: true },
    showManager: { label: { en: "Show manager filter" }, type: "OnOff", defaultValue: true, bindable: true },
    managerPlaceholder: { label: { en: "Manager placeholder" }, type: "Text", defaultValue: "All managers", bindable: true },
    showSearch: { label: { en: "Show search" }, type: "OnOff", defaultValue: true, bindable: true },
    searchPlaceholder: { label: { en: "Search placeholder" }, type: "Text", defaultValue: "Search projects…", bindable: true },
    searchDebounce: { label: { en: "Search debounce (ms)" }, type: "Number", options: { min: 0, max: 2000, step: 50 }, defaultValue: 250, bindable: true, section: "settings" },
    showClear: { label: { en: "Show clear button" }, type: "OnOff", defaultValue: true, bindable: true },
    wrapInCard: { label: { en: "Wrap in a card" }, type: "OnOff", defaultValue: true, bindable: true },

    // ---- initial values (optional, bindable) ----
    valueStatus: { label: { en: "Status value" }, type: "Text", defaultValue: "", bindable: true },
    valueManager: { label: { en: "Manager value" }, type: "Text", defaultValue: "", bindable: true },
    valueSearch: { label: { en: "Search value" }, type: "Text", defaultValue: "", bindable: true },

    // ---- theme (standard across pp- components) ----
    primaryColor: { label: { en: "Primary color" }, type: "Color", defaultValue: "#10b981", bindable: true },
    accentColor: { label: { en: "Accent color" }, type: "Color", defaultValue: "#6366f1", bindable: true },
    darkMode: {
      label: { en: "Theme mode" }, type: "TextSelect",
      options: { options: [
        { value: "auto", label: { en: "Auto (system)" } },
        { value: "light", label: { en: "Light" } },
        { value: "dark", label: { en: "Dark" } },
      ] }, defaultValue: "auto", bindable: true,
    },
    radius: { label: { en: "Corner radius (px)" }, type: "Number", options: { min: 0, max: 32, step: 1 }, defaultValue: 16, bindable: true },
  },
};
