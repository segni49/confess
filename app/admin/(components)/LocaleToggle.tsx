

export function LocaleToggle({ locale, setLocale }: { locale: string; setLocale: (l: string) => void }) {
  return (
    <button
      className="px-3 py-1 rounded bg-gray-200 hover:bg-gray-300 text-sm font-medium ml-2"
      onClick={() => setLocale(locale === "en" ? "am" : "en")}
      aria-label="Switch language"
    >
      {locale === "en" ? "አማርኛ" : "English"}
    </button>
  );
}
