

export function RulesEditor({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <textarea
        className="w-full h-40 p-2 border rounded font-mono"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="Enter rules/support text (Markdown supported)"
      />
    </div>
  );
}

export function MarkdownPreview({ value }: { value: string }) {
  // For simplicity, use dangerouslySetInnerHTML with basic Markdown-to-HTML (in production use a library)
  function mdToHtml(md: string) {
    return md.replace(/\n/g, '<br/>').replace(/\*\*(.*?)\*\*/g, '<b>$1</b>');
  }
  return (
    <div className="prose prose-sm border rounded p-2 bg-gray-50 mt-2" dangerouslySetInnerHTML={{ __html: mdToHtml(value) }} />
  );
}
