"use client";
import { useState } from "react";

export function DiffRedactor({ original, onRedact }: { original: string; onRedact: (redacted: string) => void }) {
  const [value, setValue] = useState(original);
  // Simple highlight: mark [redacted] tokens
  function highlight(text: string) {
    return text.replace(/\[redacted\]/g, '<span class="bg-yellow-200">[redacted]</span>');
  }
  return (
    <div>
      <textarea
        className="w-full h-32 p-2 border rounded font-mono"
        value={value}
        onChange={e => setValue(e.target.value)}
        placeholder="Redact sensitive info using [redacted]"
      />
      <div className="prose prose-sm border rounded p-2 bg-gray-50 mt-2" dangerouslySetInnerHTML={{ __html: highlight(value) }} />
      <button className="mt-2 px-3 py-1 bg-blue-600 text-white rounded" onClick={() => onRedact(value)}>
        Save Redaction
      </button>
    </div>
  );
}
