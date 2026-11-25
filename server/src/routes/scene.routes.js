
import { Router } from 'express';
import { generateSceneSpec } from '../services/gemini.service.js';

const router = Router();

router.post('/generate', async (req, res) => {
  try {
    const { prompt } = req.body ?? {};

    if (typeof prompt !== 'string' || !prompt.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Please provide a scene description.',
      });
    }

    if (prompt.length > 1000) {
      return res.status(400).json({
        success: false,
        error: 'Prompt must be under 1000 characters.',
      });
    }

    const scene = await generateSceneSpec(prompt.trim());

    return res.json({
      success: true,
      scene,
    });

  } catch (error) {
    console.error('Gemini generation error:', error);

    return res.status(500).json({
      success: false,
      error: error.message || 'AI scene generation failed.',
    });
  }
});

export default router;
