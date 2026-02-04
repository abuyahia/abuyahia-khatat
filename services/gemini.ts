
import { GoogleGenAI } from "@google/genai";
import { CalligraphyStyle, ImageSize, AspectRatio } from "../types";

export class GeminiService {
  private static getClient() {
    return new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  /**
   * Generates a calligraphy image using Gemini 3 Pro Image
   */
  static async generateCalligraphy(
    text: string, 
    style: CalligraphyStyle, 
    size: ImageSize = '1K',
    aspectRatio: AspectRatio = '1:1',
    backgroundImage?: string,
    presetPrompt?: string
  ): Promise<string> {
    const ai = this.getClient();
    
    // Construct an elaborate prompt for artistic calligraphy
    let backgroundDescription = 'Incorporate artistic elements like gold leaf textures, deep ink gradients, and an abstract yet harmonious background.';
    
    if (backgroundImage) {
      backgroundDescription = 'Integrate this calligraphy seamlessly onto the provided background image, matching its lighting and texture.';
    } else if (presetPrompt) {
      backgroundDescription = `The background should be: ${presetPrompt}. The calligraphy must blend perfectly with this environment.`;
    }

    const prompt = `Create a high-quality, professional artistic painting of Arabic calligraphy. 
    The text to be written is: "${text}". 
    The style should be "${style}". 
    The composition should be elegant, balanced, and visually striking. 
    ${backgroundDescription} 
    Ensure the Arabic script is beautiful and reflects the spirit of "${style}" calligraphy. 
    Cinematic lighting, hyper-detailed, 8k resolution artistic style.`;

    const parts: any[] = [{ text: prompt }];
    
    if (backgroundImage) {
      const data = backgroundImage.includes(',') ? backgroundImage.split(',')[1] : backgroundImage;
      parts.push({
        inlineData: {
          data: data,
          mimeType: 'image/png'
        }
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: { parts },
      config: {
        imageConfig: {
          aspectRatio,
          imageSize: size
        }
      }
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }

    throw new Error("No image data found in response");
  }

  static async editImage(
    base64Image: string, 
    editPrompt: string,
    mimeType: string = 'image/png'
  ): Promise<string> {
    const ai = this.getClient();
    const data = base64Image.includes(',') ? base64Image.split(',')[1] : base64Image;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: data,
              mimeType: mimeType
            }
          },
          {
            text: `Apply the following artistic edits to this image: ${editPrompt}. Maintain the integrity of any Arabic text present but enhance its visual appeal.`
          }
        ]
      }
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }

    throw new Error("No image data found in editing response");
  }
}
