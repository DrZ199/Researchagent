import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';

export default function ExportModal({ isOpen, onClose, sessionId, sessionTitle }) {
  const [format, setFormat] = useState('markdown');
  const [loading, setLoading] = useState(false);

  const formats = [
    { value: 'markdown', label: 'Markdown', ext: 'md' },
    { value: 'pdf', label: 'PDF', ext: 'pdf' },
    { value: 'csv', label: 'CSV', ext: 'csv' },
    { value: 'bibtex', label: 'BibTeX', ext: 'bib' }
  ];

  const handleExport = async () => {
    setLoading(true);

    try {
      const response = await fetch('/api/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: sessionId, format })
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const selectedFormat = formats.find(f => f.value === format);
        a.download = `${sessionTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.${selectedFormat.ext}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        onClose();
      }
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Export Results</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Export Format</label>
            <div className="space-y-2">
              {formats.map(fmt => (
                <label key={fmt.value} className="flex items-center gap-2 p-3 border rounded cursor-pointer hover:bg-gray-50">
                  <input
                    type="radio"
                    name="format"
                    value={fmt.value}
                    checked={format === fmt.value}
                    onChange={(e) => setFormat(e.target.value)}
                    className="w-4 h-4"
                  />
                  <span>{fmt.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <Button onClick={handleExport} disabled={loading} className="flex-1">
              {loading ? 'Exporting...' : 'Download'}
            </Button>
            <Button variant="outline" onClick={onClose}>Cancel</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
