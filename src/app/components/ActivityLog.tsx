import type { MediaEventPayload } from '../../react';

export interface ActivityEntry {
  event: string;
  payload: MediaEventPayload;
  at: number;
}

export function ActivityLog({ entries }: { entries: ActivityEntry[] }) {
  if (entries.length === 0) return null;
  return (
    <aside className="activity-log">
      <h2>Recent activity</h2>
      <p className="activity-log__note">
        Subscribed independently via <code>useMediaEvents</code> — separate from media-core's default console
        logger.
      </p>
      <ul>
        {entries.map((entry, i) => (
          <li key={i}>
            <code>{entry.event}</code> · {entry.payload.itemId} · {new Date(entry.at).toLocaleTimeString()}
          </li>
        ))}
      </ul>
    </aside>
  );
}
