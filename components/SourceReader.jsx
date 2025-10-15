import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';

export default function SourceReader({ isOpen, onClose, source }) {
  if (!source) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='max-w-4xl max-h-[80vh] overflow-y-auto'>
        <DialogHeader>
          <DialogTitle>{source.title}</DialogTitle>
        </DialogHeader>

        <div className='space-y-4'>
          {source.authors && (
            <p className='text-sm text-gray-600'>Authors: {source.authors}</p>
          )}

          {source.type === 'pdf' && (
            <div className='border rounded p-4 bg-gray-50'>
              <p className='text-sm text-gray-600'>PDF Source</p>
              <p className='text-xs text-gray-500 mt-1'>
                PDF viewer integration would be implemented here using react-pdf
              </p>
            </div>
          )}

          {source.type === 'web' && source.url && (
            <div>
              <a
                href={source.url}
                target='_blank'
                rel='noopener noreferrer'
                className='text-primary hover:underline text-sm'
              >
                Open Original →
              </a>
            </div>
          )}

          {source.summary && (
            <div>
              <h3 className='font-medium mb-2'>Summary</h3>
              <p className='text-sm text-gray-700'>{source.summary}</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
