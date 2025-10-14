import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import TopNav from '../../components/TopNav';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Slider } from '../../components/ui/slider';

export default function NewResearch() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [models, setModels] = useState([]);

  const [formData, setFormData] = useState({
    title: '',
    objective: '',
    output_format: 'summary',
    model_name: 'free-ephemeral',
    temperature: 0.2
  });

  useEffect(() => {
    fetchModels();
  }, []);

  const fetchModels = async () => {
    try {
      const response = await fetch('/api/models/list');
      const data = await response.json();
      setModels(data.models || []);
      if (data.models && data.models.length > 0) {
        setFormData(prev => ({ ...prev, model_name: data.models[0].id }));
      }
    } catch (error) {
      console.error('Failed to fetch models:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/sessions/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        const data = await response.json();
        router.push(`/session/${data.session.id}`);
      }
    } catch (error) {
      console.error('Failed to create session:', error);
    } finally {
      setLoading(false);
    }
  };

  const isValid = formData.title.length > 0 && formData.objective.length > 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <TopNav />

      <main className="pt-16">
        <div className="max-w-3xl mx-auto px-6 py-12">
          <h1 className="text-3xl font-bold mb-8">New Research Session</h1>

          <form onSubmit={handleSubmit} className="space-y-6 bg-white p-8 rounded-lg shadow">
            <div>
              <label className="block text-sm font-medium mb-2">
                Research Title *
              </label>
              <Input
                placeholder="Ex: Systematic review: masks and respiratory infection transmission (2010-2025)"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                maxLength={200}
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                {formData.title.length}/200
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Research Objective *
              </label>
              <p className="text-xs text-gray-600 mb-2">
                Give your main question and 2 constraints: timeframe and study type (e.g., RCTs only).
              </p>
              <Textarea
                placeholder="Example: What is the effectiveness of face masks in preventing respiratory infections? Focus on randomized controlled trials published between 2010-2025."
                value={formData.objective}
                onChange={(e) => setFormData({ ...formData, objective: e.target.value })}
                rows={5}
                maxLength={2000}
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                {formData.objective.length}/2000
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Preferred Output Format
              </label>
              <Select
                value={formData.output_format}
                onValueChange={(val) => setFormData({ ...formData, output_format: val })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="summary">Summary</SelectItem>
                  <SelectItem value="bullet">Bullet List</SelectItem>
                  <SelectItem value="json">Structured JSON</SelectItem>
                  <SelectItem value="markdown">Markdown</SelectItem>
                  <SelectItem value="citation">Citation List</SelectItem>
                  <SelectItem value="csv">CSV</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                AI Model
              </label>
              <Select
                value={formData.model_name}
                onValueChange={(val) => setFormData({ ...formData, model_name: val })}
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
              <label className="block text-sm font-medium mb-2">
                Temperature: {formData.temperature.toFixed(1)}
              </label>
              <Slider
                value={[formData.temperature]}
                onValueChange={([val]) => setFormData({ ...formData, temperature: val })}
                min={0}
                max={1}
                step={0.1}
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Very Precise (0.0)</span>
                <span>Balanced (0.5)</span>
                <span>Creative (1.0)</span>
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <Button type="submit" disabled={!isValid || loading} className="flex-1">
                {loading ? 'Creating...' : 'Create Session'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push('/')}
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
