import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import TopNav from '../../components/TopNav';
import { Button } from '../../components/ui/button';

export default function SourceViewer() {
  const router = useRouter();
  const { id } = router.query;
  const [source, setSource] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchSource = useCallback(async () => {
    try {
      const response = await fetch(`/api/sources/${id}`);
      const data = await response.json();
      setSource(data);
    } catch (error) {
      console.error('Failed to fetch source:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      fetchSource();
    }
  }, [id, fetchSource]);

  if (loading) {
    return (
      <div className='min-h-screen bg-gray-50'>
        <TopNav />
        <div className='pt-16 flex items-center justify-center h-screen'>
          <p>Loading source...</p>
        </div>
      </div>
    );
  }

  if (!source) {
    return (
      <div className='min-h-screen bg-gray-50'>
        <TopNav />
        <div className='pt-16 flex items-center justify-center h-screen'>
          <p>Source not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-gray-50'>
      <TopNav />

      <main className='pt-16'>
        <div className='max-w-6xl mx-auto px-6 py-8'>
          <div className='bg-white rounded-lg shadow p-6 mb-6'>
            <div className='flex items-start justify-between mb-4'>
              <div>
                <h1 className='text-2xl font-bold mb-2'>{source.title}</h1>
                {source.authors && (
                  <p className='text-gray-600'>Authors: {source.authors}</p>
                )}
                {source.publication_date && (
                  <p className='text-gray-500 text-sm'>
                    Published:{' '}
                    {new Date(source.publication_date).toLocaleDateString()}
                  </p>
                )}
              </div>

              <Button variant='outline' onClick={() => router.back()}>
                Close
              </Button>
            </div>

            {source.url && (
              <a
                href={source.url}
                target='_blank'
                rel='noopener noreferrer'
                className='text-primary hover:underline block mb-4'
              >
                Open Original →
              </a>
            )}

            {source.type === 'pdf' && (
              <div className='border-2 border-dashed rounded-lg p-12 text-center bg-gray-50'>
                <p className='text-gray-600'>PDF Viewer</p>
                <p className='text-sm text-gray-500 mt-2'>
                  PDF viewer integration with react-pdf would be implemented
                  here
                </p>
              </div>
            )}

            {source.summary && (
              <div className='mt-6'>
                <h2 className='font-semibold mb-2'>Summary</h2>
                <p className='text-gray-700'>{source.summary}</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
