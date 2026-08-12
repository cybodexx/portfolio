import { GoogleGenAI } from '@google/genai';
const ai = new GoogleGenAI({});
async function test() {
  const response = await ai.models.generateContent({
    model: 'gemini-3.1-pro-preview',
    contents: 'hello',
    config: {
      thinkingConfig: {
        thinkingLevel: 'HIGH'
      }
    }
  });
  console.log(response.text);
}
test().catch(console.error);
