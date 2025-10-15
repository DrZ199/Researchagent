import { useState, useEffect } from 'react';
import TopNav from '../components/TopNav';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '../components/ui/select';
import { Slider } from '../components/ui/slider';

export default function Settings() {
  const [models, setModels] = useState([]);
  const [settings, setSettings] = useState({
    defaultModel: 'free-ephemeral',
    defaultTemperature: 0.2,
    defaultMaxTokens: 1500
  });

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

  const handleSave = () => {
    localStorage.setItem('research-agent-settings', JSON.stringify(settings));
    // eslint-disable-next-line no-alert
    alert('Settings saved!');
  };

  return (
    <div className='min-h-screen bg-gray-50'>
      <TopNav />

      <main className='pt-16'>
        <div className='max-w-3xl mx-auto px-6 py-12'>
          <h1 className='text-3xl font-bold mb-8'>Settings</h1>

          <div className='bg-white rounded-lg shadow p-8 space-y-8'>
            <div>
              <h2 className='text-xl font-semibold mb-4'>OpenRouter API Key</h2>
              <p className='text-sm text-gray-600 mb-4'>
                Your API key is stored securely and never exposed to the client.
              </p>
              <Input type='password' placeholder='sk-or-...' disabled />
              <p className='text-xs text-gray-500 mt-2'>
                Get your free API key at{' '}
                <a
                  href='https://openrouter.ai'
                  target='_blank'
                  rel='noopener noreferrer'
                  className='text-primary hover:underline'
                >
                  openrouter.ai
                </a>
              </p>
              <p className='text-xs text-gray-500 mt-2'>
                Note: API keys are configured via environment variables on the
                server.
              </p>
            </div>

            <div>
              <h2 className='text-xl font-semibold mb-4'>
                Default Model Settings
              </h2>

              <div className='space-y-4'>
                <div>
                  <label className='block text-sm font-medium mb-2'>
                    Default Model
                  </label>
                  <Select
                    value={settings.defaultModel}
                    onValueChange={val =>
                      setSettings({ ...settings, defaultModel: val })
                    }
                  >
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
                  <label className='block text-sm font-medium mb-2'>
                    Default Temperature:{' '}
                    {settings.defaultTemperature.toFixed(1)}
                  </label>
                  <Slider
                    value={[settings.defaultTemperature]}
                    onValueChange={([val]) =>
                      setSettings({ ...settings, defaultTemperature: val })
                    }
                    min={0}
                    max={1}
                    step={0.1}
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium mb-2'>
                    Default Max Tokens
                  </label>
                  <Input
                    type='number'
                    value={settings.defaultMaxTokens}
                    onChange={e =>
                      setSettings({
                        ...settings,
                        defaultMaxTokens: parseInt(e.target.value, 10)
                      })
                    }
                    min={100}
                    max={4000}
                  />
                </div>
              </div>
            </div>

            <div className='pt-4'>
              <Button onClick={handleSave} className='w-full'>
                Save Settings
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
