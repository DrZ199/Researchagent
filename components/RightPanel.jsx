import { useState } from 'react';
import SourceCard from './SourceCard';
import { Button } from './ui/button';

export default function RightPanel({ sessionId, sources = [], onSourceAdded }) {
  const [showMenu, setShowMenu] = useState(false);

  const handleAddPDF = () => {
    document.getElementById('pdf-upload').click();
    setShowMenu(false);
  };

  const handleFileChange = async e => {
    const file = e.target.files[0];
    if (!file) {
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('session_id', sessionId);

    try {
      const response = await fetch('/api/upload-source', {
        method: 'POST',
        body: formData
      });

      if (response.ok) {
        if (onSourceAdded) {
          onSourceAdded();
        }
      }
    } catch (error) {
      console.error('Upload failed:', error);
    }
  };

  return (
    <div className='fixed right-0 top-16 bottom-0 w-80 bg-white border-l border-gray-200 overflow-y-auto'>
      <div className='p-4'>
        <div className='flex items-center justify-between mb-4'>
          <h2 className='text-lg font-semibold'>Sources</h2>

          <div className='relative'>
            <Button size='sm' onClick={() => setShowMenu(!showMenu)}>
              + Add
            </Button>

            {showMenu && (
              <div className='absolute right-0 mt-2 w-48 bg-white border rounded-lg shadow-lg'>
                <button
                  onClick={handleAddPDF}
                  className='w-full text-left px-4 py-2 hover:bg-gray-100'
                >
                  Upload PDF
                </button>
                <button
                  onClick={() => {
                    // eslint-disable-next-line no-alert
                    const url = prompt('Enter URL:');
                    if (url) {
                      fetch('/api/add-url-source', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ session_id: sessionId, url })
                      }).then(() => {
                        if (onSourceAdded) {
                          onSourceAdded();
                        }
                      });
                    }
                    setShowMenu(false);
                  }}
                  className='w-full text-left px-4 py-2 hover:bg-gray-100'
                >
                  Add URL
                </button>
              </div>
            )}
          </div>

          <input
            type='file'
            id='pdf-upload'
            accept='.pdf'
            className='hidden'
            onChange={handleFileChange}
          />
        </div>

        {sources.length === 0 ? (
          <p className='text-sm text-gray-500 text-center py-8'>
            No sources yet. Add sources to begin research.
          </p>
        ) : (
          <div className='space-y-2'>
            {sources.map(source => (
              <SourceCard key={source.id} source={source} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
