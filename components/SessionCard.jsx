import Link from 'next/link';
import { Badge } from './ui/badge';

export default function SessionCard({ session }) {
  const statusColors = {
    planning: 'default',
    executing: 'warning',
    completed: 'success',
    failed: 'destructive'
  };

  return (
    <Link href={`/session/${session.id}`}>
      <div className="p-4 border rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-medium text-sm line-clamp-2">{session.title}</h3>
          <Badge variant={statusColors[session.status]}>
            {session.status}
          </Badge>
        </div>
        <p className="text-xs text-gray-500">
          {new Date(session.created_at).toLocaleDateString()}
        </p>
      </div>
    </Link>
  );
}
