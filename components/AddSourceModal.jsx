import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';

export default function AddSourceModal({
  isOpen,
  onClose,
  sessionId,
  onSuccess
}) {
  const [tab, setTab] = useState('pdf');
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFileUpload = async e => {
    const file = e.target.files[0];
    if (!file) {
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('session_id', sessionId);

    try {
      const response = await fetch('/api/upload-source', {
        method: 'POST',
        body: formData
      });

      if (response.ok) {
        if (onSuccess) {
          onSuccess();
        }
        onClose();
      }
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddURL = async () => {
    if (!url) {
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/add-url-source', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: sessionId, url })
      });

      if (response.ok) {
        if (onSuccess) {
          onSuccess();
        }
        onClose();
        setUrl('');
      }
    } catch (error) {
      console.error('Add URL failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Source</DialogTitle>
        </DialogHeader>

        <div className='flex gap-2 border-b mb-4'>
          <button
            onClick={() => setTab('pdf')}
            className={`px-4 py-2 ${tab === 'pdf' ? 'border-b-2 border-primary font-medium' : 'text-gray-500'}`}
          >
            Upload PDF
          </button>
          <button
            onClick={() => setTab('url')}
            className={`px-4 py-2 ${tab === 'url' ? 'border-b-2 border-primary font-medium' : 'text-gray-500'}`}
          >
            Add URL
          </button>
        </div>

        {tab === 'pdf' ? (
          <div>
            <label className='block w-full border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:bg-gray-50'>
              <input
                type='file'
                accept='.pdf'
                className='hidden'
                onChange={handleFileUpload}
                disabled={loading}
              />
              <p className='text-sm text-gray-600'>
                {loading ? 'Uploading...' : 'Choose PDF file or drag here'}
              </p>
              <p className='text-xs text-gray-400 mt-2'>PDF only, max 10MB</p>
            </label>
          </div>
        ) : (
          <div className='space-y-4'>
            <Input
              placeholder='https://example.com/paper.pdf'
              value={url}
              onChange={e => setUrl(e.target.value)}
              disabled={loading}
            />
            <Button
              onClick={handleAddURL}
              disabled={loading || !url}
              className='w-full'
            >
              {loading ? 'Adding...' : 'Add URL'}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
