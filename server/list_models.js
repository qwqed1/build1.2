const GEMINI_API_KEY = 'AIzaSyDzNw4x9XvXCCFTq1c8vWaR39bzOnSK7Ck';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

async function listModels() {
  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`);
    const data = await response.json();
    
    if (data.models) {
      console.log('Available models for generateContent:');
      const chatModels = data.models.filter(m => 
        m.supportedGenerationMethods.includes('generateContent')
      );
      chatModels.forEach(m => console.log(`- ${m.name}`));
    } else {
      console.log('No models found or error:', data);
    }
  } catch (error) {
    console.error('Error fetching models:', error);
  }
}

listModels();
