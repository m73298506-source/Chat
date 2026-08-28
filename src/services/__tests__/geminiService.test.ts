import { describe, it, expect } from 'vitest';
import { validateApiKey, AVAILABLE_MODELS } from '../geminiService';

describe('geminiService', () => {
  it('should list available Gemini models', () => {
    expect(AVAILABLE_MODELS.length).toBeGreaterThan(0);
    expect(AVAILABLE_MODELS[0].id).toBe('gemini-2.0-flash');
  });

  it('should return false for empty or invalid API key validation without throwing', async () => {
    const isValid = await validateApiKey('');
    expect(isValid).toBe(false);
  });
});
