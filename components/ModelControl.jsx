import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from './ui/select';
import { Slider } from './ui/slider';

export default function ModelControl({
  isOpen,
  onClose,
  _sessionId,
  currentModel,
  currentTemperature
}) {
  const [models, setModels] = useState([]);
  const [selectedModel, setSelectedModel] = useState(
    currentModel || 'free-ephemeral'
  );
  const [temperature, setTemperature] = useState(currentTemperature || 0.2);

  useEffect(() => {
    fetchModels();
  }, []);

  const fetchModels = async () => {
    try {
      const response = await fetch('/api/models/list');
      const data = await response.json();
      setModels(data.models || []);
    } catch (error) {
      console.error('Failed to fetch models:', error);
    }
  };

  const handleSave = async () => {
    // Update session model and temperature
    // This would require a new API endpoint or updating the session
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Model Settings</DialogTitle>
        </DialogHeader>

        <div className='space-y-6'>
          <div>
            <label className='text-sm font-medium mb-2 block'>AI Model</label>
            <Select value={selectedModel} onValueChange={setSelectedModel}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {models.map(model => (
                  <SelectItem key={model.id} value={model.id}>
                    {model.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className='text-sm font-medium mb-2 block'>
              Temperature: {temperature.toFixed(1)}
            </label>
            <Slider
              value={[temperature]}
              onValueChange={([val]) => setTemperature(val)}
              min={0}
              max={1}
              step={0.1}
            />
            <div className='flex justify-between text-xs text-gray-500 mt-1'>
              <span>Precise</span>
              <span>Creative</span>
            </div>
          </div>

          <div className='flex gap-2'>
            <Button onClick={handleSave} className='flex-1'>
              Apply
            </Button>
            <Button variant='outline' onClick={onClose}>
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
