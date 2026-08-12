import { GoogleGenAI } from '@google/genai';
const ai = new GoogleGenAI({});
async function test() {
  const resp = await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: 'a small dog running in a park',
    config: { aspectRatio: '16:9' }
  });
  console.log(JSON.stringify(resp, null, 2));
}
test().catch(console.error);
