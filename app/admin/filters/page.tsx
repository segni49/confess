"use client";
import { useState, useEffect } from "react";
import { FilterEditor } from "../(components)/FilterEditor";
import en from "../(i18n)/en.json";
import am from "../(i18n)/am.json";
import { LocaleToggle } from "../(components)/LocaleToggle";

export default function FiltersPage() {
  const [locale, setLocale] = useState("en");
  const t = locale === "en" ? en : am;
  const [filters, setFilters] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/filters")
      .then((res) => res.json())
      .then((data) => {
        setFilters(data.filters);
        setLoading(false);
      });
  }, []);
  async function handleSave() {
    setSaving(true);
    setSaveStatus(null);
    const res = await fetch("/api/admin/filters", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ filters }),
    });
    if (res.ok) {
      setSaveStatus("Saved!");
    } else {
      setSaveStatus("Error saving filters");
    }
    setSaving(false);
  }
  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-bold">{t.filters}</h1>
        <LocaleToggle locale={locale} setLocale={setLocale} />
      </div>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <>
          <FilterEditor value={filters} onChange={setFilters} />
          <button
            className="mt-2 px-3 py-1 bg-blue-600 text-white rounded disabled:opacity-50"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? (t.saving || "Saving...") : t.save}
          </button>
          {saveStatus && <div className="mt-2 text-sm">{saveStatus}</div>}
        </>
      )}
    </div>
  );
}
