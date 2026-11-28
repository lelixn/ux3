import { Router } from 'express';
import { generateSceneSpec } from '../services/gemini.service.js';

const router = Router();

// In-flight request lock map to prevent duplicate identical concurrent submissions
const activeRequests = new Map();

router.post('/generate', async (req, res) => {
  const { prompt } = req.body ?? {};

  if (typeof prompt !== 'string' || !prompt.trim()) {
    return res.status(400).json({
      success: false,
      error: 'Please provide a natural-language scene description.',
    });
  }

  const trimmedPrompt = prompt.trim();

  if (trimmedPrompt.length < 3) {
    return res.status(400).json({
      success: false,
      error: 'Prompt is too short. Please provide at least 3 characters.',
    });
  }

  if (trimmedPrompt.length > 1000) {
    return res.status(400).json({
      success: false,
      error: 'Prompt must be under 1000 characters.',
    });
  }

  const promptKey = trimmedPrompt.toLowerCase();

  // Deduplicate in-flight requests: if identical prompt is currently running, reuse its promise
  if (activeRequests.has(promptKey)) {
    try {
      console.log(`[UX3 API] Deduplicating concurrent request for prompt: "${trimmedPrompt.slice(0, 40)}..."`);
      const scene = await activeRequests.get(promptKey);
      return res.json({
        success: true,
        scene,
        cached: true,
      });
    } catch (error) {
      return res.status(error.status || 500).json({
        success: false,
        error: error.message || 'AI scene generation failed.',
      });
    }
  }

  const generationPromise = generateSceneSpec(trimmedPrompt);
  activeRequests.set(promptKey, generationPromise);

  try {
    const scene = await generationPromise;

    return res.json({
      success: true,
      scene,
    });
  } catch (error) {
    console.error('[UX3 API] Scene generation error:', error.message);

    const status = error.status || 500;
    return res.status(status).json({
      success: false,
      error: error.message || 'AI scene generation failed.',
    });
  } finally {
    activeRequests.delete(promptKey);
  }
});

export default router;
