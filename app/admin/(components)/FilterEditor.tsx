"use client";
import { useState } from "react";

export function FilterEditor({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [error, setError] = useState<string | null>(null);
  function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const val = e.target.value;
    try {
      JSON.parse(val);
      setError(null);
    } catch {
      setError("Invalid JSON");
    }
    onChange(val);
  }
  return (
    <div>
      <label htmlFor="filter-editor-textarea" className="block text-sm font-medium mb-1">Filter JSON</label>
      <textarea
        id="filter-editor-textarea"
        className="w-full h-40 p-2 border rounded font-mono"
        value={value}
        onChange={handleChange}
        placeholder="Enter filter JSON..."
        title="Filter JSON editor"
      />
      {error && <div className="text-red-600 text-xs mt-1">{error}</div>}
    </div>
  );
}
