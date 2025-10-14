import { useEffect, useState } from 'react';
import Link from 'next/link';
import TopNav from '../components/TopNav';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';

export default function Home() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      const response = await fetch('/api/sessions/list?limit=6');
      const data = await response.json();
      setSessions(data.sessions || []);
    } catch (error) {
      console.error('Failed to fetch sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const statusColors = {
    planning: 'default',
    executing: 'warning',
    completed: 'success',
    failed: 'destructive'
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <TopNav />

      <main className="pt-16">
        <div className="max-w-6xl mx-auto px-6 py-12">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Research Assistant
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              AI-powered literature review and evidence extraction
            </p>
            <Link href="/research/new">
              <Button size="lg">Create New Research</Button>
            </Link>
          </div>

          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-semibold">Recent Sessions</h2>
              <Link href="/sessions" className="text-primary hover:underline">
                View All
              </Link>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-48 bg-white rounded-lg border animate-pulse"></div>
                ))}
              </div>
            ) : sessions.length === 0 ? (
              <Card>
                <CardContent className="pt-12 pb-12 text-center">
                  <p className="text-gray-500 mb-4">No research sessions yet</p>
                  <Link href="/research/new">
                    <Button>Create Your First Research</Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {sessions.map(session => (
                  <Link key={session.id} href={`/session/${session.id}`}>
                    <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <CardTitle className="text-lg line-clamp-2">
                            {session.title}
                          </CardTitle>
                          <Badge variant={statusColors[session.status]}>
                            {session.status}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-gray-600 line-clamp-3 mb-4">
                          {session.objective}
                        </p>
                        <p className="text-xs text-gray-400">
                          {new Date(session.created_at).toLocaleDateString()}
                        </p>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
