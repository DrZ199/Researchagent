import { sanitizePrompt } from '../../lib/utils';

describe('sanitizePrompt', () => {
  it('removes script tags', () => {
    const input = 'Clean text <script>alert("xss")</script> more text';
    const result = sanitizePrompt(input);
    expect(result).toBe('Clean text  more text');
  });

  it('removes HTML tags', () => {
    const input = 'Text with <div>HTML</div> <span>tags</span>';
    const result = sanitizePrompt(input);
    expect(result).toBe('Text with HTML tags');
  });

  it('handles empty input', () => {
    const result = sanitizePrompt('');
    expect(result).toBe('');
  });

  it('handles null input', () => {
    const result = sanitizePrompt(null);
    expect(result).toBe('');
  });

  it('handles undefined input', () => {
    const result = sanitizePrompt(undefined);
    expect(result).toBe('');
  });

  it('preserves clean text', () => {
    const input = 'This is clean text with no HTML';
    const result = sanitizePrompt(input);
    expect(result).toBe(input);
  });
});
