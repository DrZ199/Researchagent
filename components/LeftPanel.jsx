import { useState, useEffect } from 'react';
import Link from 'next/link';
import SessionCard from './SessionCard';

export default function LeftPanel() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      const response = await fetch('/api/sessions/list');
      const data = await response.json();
      setSessions(data.sessions || []);
    } catch (error) {
      console.error('Failed to fetch sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='fixed left-0 top-16 bottom-0 w-72 bg-white border-r border-gray-200 overflow-y-auto'>
      <div className='p-4'>
        <h2 className='text-lg font-semibold mb-4'>Research Sessions</h2>

        {loading ? (
          <div className='space-y-3'>
            {[1, 2, 3].map(i => (
              <div
                key={i}
                className='h-24 bg-gray-100 rounded-lg animate-pulse'
              ></div>
            ))}
          </div>
        ) : sessions.length === 0 ? (
          <div className='text-center py-8'>
            <p className='text-gray-500 mb-4'>No research sessions yet</p>
            <Link href='/research/new' className='text-primary hover:underline'>
              Create New Research
            </Link>
          </div>
        ) : (
          <div className='space-y-2'>
            {sessions.map(session => (
              <SessionCard key={session.id} session={session} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
