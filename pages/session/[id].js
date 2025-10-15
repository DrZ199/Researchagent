import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import TopNav from '../../components/TopNav';
import LeftPanel from '../../components/LeftPanel';
import RightPanel from '../../components/RightPanel';
import FindingCard from '../../components/FindingCard';
import ExportModal from '../../components/ExportModal';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Input } from '../../components/ui/input';

export default function SessionView() {
  const router = useRouter();
  const { id } = router.query;

  const [session, setSession] = useState(null);
  const [sources, setSources] = useState([]);
  const [findings, setFindings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showExportModal, setShowExportModal] = useState(false);
  const [query, setQuery] = useState('');

  const generatePlan = useCallback(
    async sessionData => {
      try {
        await fetch('/api/generate-plan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            session_id: sessionData.id,
            objective: sessionData.objective
          })
        });
        // Refetch session after generating plan
        const response = await fetch(`/api/sessions/${id}`);
        const data = await response.json();
        setSession(data.session);
        setSources(data.sources || []);
        setFindings(data.findings || []);
      } catch (error) {
        console.error('Failed to generate plan:', error);
      }
    },
    [id]
  );

  const fetchSession = useCallback(async () => {
    try {
      const response = await fetch(`/api/sessions/${id}`);
      const data = await response.json();

      setSession(data.session);
      setSources(data.sources || []);
      setFindings(data.findings || []);

      if (data.session.status === 'planning' && !data.session.plan) {
        generatePlan(data.session);
      }
    } catch (error) {
      console.error('Failed to fetch session:', error);
    } finally {
      setLoading(false);
    }
  }, [id, generatePlan]);

  useEffect(() => {
    if (id) {
      fetchSession();
    }
  }, [id, fetchSession]);

  const handleRAGQuery = async () => {
    if (!query) {
      return;
    }

    try {
      const response = await fetch('/api/rag-query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: id,
          query
        })
      });

      const data = await response.json();
      // eslint-disable-next-line no-alert
      alert(data.answer);
      setQuery('');
    } catch (error) {
      console.error('RAG query failed:', error);
    }
  };

  if (loading) {
    return (
      <div className='min-h-screen bg-gray-50'>
        <TopNav />
        <div className='pt-16 flex items-center justify-center h-screen'>
          <p>Loading session...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className='min-h-screen bg-gray-50'>
        <TopNav />
        <div className='pt-16 flex items-center justify-center h-screen'>
          <p>Session not found</p>
        </div>
      </div>
    );
  }

  const statusColors = {
    planning: 'default',
    executing: 'warning',
    completed: 'success',
    failed: 'destructive'
  };

  return (
    <div className='min-h-screen bg-gray-50'>
      <TopNav />

      <div className='pt-16 flex'>
        <LeftPanel />

        <main className='flex-1 ml-72 mr-80 p-8'>
          <div className='max-w-4xl mx-auto'>
            <div className='flex items-start justify-between mb-6'>
              <div>
                <h1 className='text-3xl font-bold mb-2'>{session.title}</h1>
                <Badge variant={statusColors[session.status]}>
                  {session.status}
                </Badge>
              </div>

              {session.status === 'completed' && (
                <Button onClick={() => setShowExportModal(true)}>
                  Export Results
                </Button>
              )}
            </div>

            <div className='bg-white rounded-lg p-6 mb-6'>
              <h2 className='font-semibold mb-2'>Research Objective</h2>
              <p className='text-gray-700'>{session.objective}</p>
            </div>

            {session.status === 'planning' && (
              <div className='bg-white rounded-lg p-6 mb-6'>
                <h2 className='font-semibold mb-4'>Research Plan</h2>
                {session.plan ? (
                  <ol className='list-decimal list-inside space-y-2'>
                    {session.plan.map((step, idx) => (
                      <li key={idx} className='text-gray-700'>
                        {step.action}
                        <span className='text-sm text-gray-500 ml-2'>
                          (~{step.estimated_tokens} tokens)
                        </span>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className='text-gray-500'>Generating plan...</p>
                )}
              </div>
            )}

            {session.status === 'completed' && findings.length > 0 && (
              <>
                <div className='bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6'>
                  <h2 className='font-semibold mb-2'>TL;DR</h2>
                  <p className='text-gray-700'>
                    [3-sentence summary would be generated here]
                  </p>
                </div>

                <div className='mb-6'>
                  <h2 className='text-2xl font-semibold mb-4'>
                    Findings ({findings.length})
                  </h2>
                  {findings.map(finding => (
                    <FindingCard key={finding.id} finding={finding} />
                  ))}
                </div>

                <div className='bg-white rounded-lg p-6 mb-6'>
                  <h2 className='font-semibold mb-4'>
                    Ask a Follow-up Question
                  </h2>
                  <div className='flex gap-2'>
                    <Input
                      placeholder='What were the side effects reported?'
                      value={query}
                      onChange={e => setQuery(e.target.value)}
                      onKeyPress={e => e.key === 'Enter' && handleRAGQuery()}
                    />
                    <Button onClick={handleRAGQuery}>Ask</Button>
                  </div>
                </div>
              </>
            )}
          </div>
        </main>

        <RightPanel
          sessionId={id}
          sources={sources}
          onSourceAdded={fetchSession}
        />
      </div>

      <ExportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        sessionId={id}
        sessionTitle={session.title}
      />
    </div>
  );
}
