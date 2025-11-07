

export function TagBadge({ tag }: { tag: string }) {
  if (!tag) return null;
  return <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded mr-1">{tag}</span>;
}

export function CWBadge({ contentWarning }: { contentWarning?: string | null }) {
  if (!contentWarning) return null;
  return <span className="inline-block bg-yellow-100 text-yellow-800 text-xs px-2 py-0.5 rounded ml-1">CW: {contentWarning}</span>;
}
