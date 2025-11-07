
import { TagBadge, CWBadge } from "./Badges";

type ModerationQueueItem = {
  id: number;
  text?: string;
  tags?: string;
  contentWarning?: string;
  status?: string;
  createdAt: string;
};
type ModerationTableProps = {
  items: ModerationQueueItem[];
  onApprove: (id: number) => void;
  onReject: (id: number) => void;
  onRedact: (id: number) => void;
};

export function ModerationTable({ items, onApprove, onReject, onRedact }: ModerationTableProps) {
  return (
    <table className="min-w-full border text-sm">
      <thead>
        <tr className="bg-gray-100">
          <th className="p-2">ID</th>
          <th className="p-2">Text</th>
          <th className="p-2">Tags</th>
          <th className="p-2">Status</th>
          <th className="p-2">Date</th>
          <th className="p-2">Actions</th>
        </tr>
      </thead>
      <tbody>
        {items.map(item => (
          <tr key={item.id} className="border-t">
            <td className="p-2">{item.id}</td>
            <td className="p-2 max-w-xs truncate">{item.text}</td>
            <td className="p-2"><TagBadge tag={item.tags || ""} /> <CWBadge contentWarning={item.contentWarning || ""} /></td>
            <td className="p-2">{item.status}</td>
            <td className="p-2">{new Date(item.createdAt).toLocaleString()}</td>
            <td className="p-2 space-x-1">
              <button className="px-2 py-1 bg-green-600 text-white rounded" onClick={() => onApprove(item.id)}>Approve</button>
              <button className="px-2 py-1 bg-red-600 text-white rounded" onClick={() => onReject(item.id)}>Reject</button>
              <button className="px-2 py-1 bg-yellow-500 text-white rounded" onClick={() => onRedact(item.id)}>Redact</button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
