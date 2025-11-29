import OpenAI from "openai";

// Multi-provider LLM support: Google AI Studio, Groq, HuggingFace
let clients: { [key: string]: OpenAI } = {};

function getClient(): OpenAI {
  // Try providers in order: GOOGLE_AI, GROQ, HUGGINGFACE
  if (process.env.GOOGLE_AI_API_KEY && !clients.google) {
    clients.google = new OpenAI({
      apiKey: process.env.GOOGLE_AI_API_KEY,
      baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
    });
  }
  
  if (process.env.GROQ_API_KEY && !clients.groq) {
    clients.groq = new OpenAI({
      apiKey: process.env.GROQ_API_KEY,
      baseURL: "https://api.groq.com/openai/v1",
    });
  }

  if (process.env.HUGGINGFACE_API_KEY && !clients.hf) {
    clients.hf = new OpenAI({
      apiKey: process.env.HUGGINGFACE_API_KEY,
      baseURL: "https://api-inference.huggingface.co/v1",
    });
  }

  // Return first available client
  if (clients.google) return clients.google;
  if (clients.groq) return clients.groq;
  if (clients.hf) return clients.hf;
  
  // Fallback to OpenAI if available
  if (process.env.OPENAI_API_KEY) {
    if (!clients.openai) {
      clients.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    }
    return clients.openai;
  }

  // Return a dummy client (will fail with clear error)
  return new OpenAI({ apiKey: "sk-dummy" });
}

function getModel(): string {
  // Use appropriate model based on available provider
  if (process.env.GOOGLE_AI_API_KEY) return "gemini-2.0-flash";
  if (process.env.GROQ_API_KEY) return "mixtral-8x7b-32768";
  if (process.env.HUGGINGFACE_API_KEY) return "meta-llama/Llama-2-70b-chat-hf";
  if (process.env.OPENAI_API_KEY) return "gpt-4o";
  return "gpt-4o"; // Fallback
}

export interface BrandKitGeneration {
  name: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  headingFont: string;
  bodyFont: string;
  brandPersonality: string;
  logoPrompt: string;
}

export interface WebsiteContent {
  hero: {
    headline: string;
    subheadline: string;
    ctaText: string;
    ctaLink: string;
  };
  features: {
    title: string;
    subtitle: string;
    features: Array<{ title: string; description: string; icon: string }>;
  };
  about: {
    title: string;
    description: string;
  };
  contact: {
    title: string;
    subtitle: string;
    email: string;
    showForm: boolean;
  };
  cta: {
    title: string;
    subtitle: string;
    buttonText: string;
    buttonLink: string;
  };
}

export async function generateBrandKit(businessDescription: string): Promise<BrandKitGeneration> {
  try {
    const response = await getClient().chat.completions.create({
      model: getModel(),
      messages: [
        {
          role: "system",
          content: `You are a brand identity expert. Generate a complete brand kit based on the business description.
          Return JSON with these fields:
          - name: A suggested brand name if not provided
          - primaryColor: Main brand color (hex)
          - secondaryColor: Supporting color (hex)
          - accentColor: Highlight color (hex)
          - backgroundColor: Light background color (hex, usually white or near-white)
          - textColor: Main text color (hex, usually dark)
          - headingFont: Font for headings (choose from: Inter, Poppins, Montserrat, Space Grotesk, Playfair Display, Merriweather)
          - bodyFont: Font for body text (choose from: Inter, Open Sans, Roboto, Lora)
          - brandPersonality: 2-3 sentences describing the brand voice and personality
          - logoPrompt: A detailed prompt that could be used to generate a logo`,
        },
        {
          role: "user",
          content: businessDescription,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return result as BrandKitGeneration;
  } catch (e) {
    console.error("Brand kit generation error:", e);
    throw e;
  }
}

export async function generateWebsiteContent(
  businessDescription: string,
  templateType: string,
  targetAudience?: string,
  brandPersonality?: string
): Promise<WebsiteContent> {
  try {
    const response = await getClient().chat.completions.create({
      model: getModel(),
      messages: [
        {
          role: "system",
          content: `You are an expert website copywriter. Generate compelling website content for a ${templateType} website.
          ${brandPersonality ? `Brand personality: ${brandPersonality}` : ""}
          ${targetAudience ? `Target audience: ${targetAudience}` : ""}
          
          Return JSON with these sections:
          - hero: { headline, subheadline, ctaText, ctaLink }
          - features: { title, subtitle, features: [{ title, description, icon (lucide icon name) }] } (3-4 features)
          - about: { title, description }
          - contact: { title, subtitle, email, showForm: true }
          - cta: { title, subtitle, buttonText, buttonLink }
          
          Make the copy engaging, professional, and conversion-focused.`,
        },
        {
          role: "user",
          content: businessDescription,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return result as WebsiteContent;
  } catch (e) {
    console.error("Content generation error:", e);
    throw e;
  }
}

export async function regenerateSectionContent(
  sectionType: string,
  currentContent: any,
  businessDescription?: string,
  brandPersonality?: string
): Promise<any> {
  try {
    const response = await getClient().chat.completions.create({
      model: getModel(),
      messages: [
        {
          role: "system",
          content: `You are an expert website copywriter. Regenerate content for a ${sectionType} section.
          ${brandPersonality ? `Brand personality: ${brandPersonality}` : ""}
          ${businessDescription ? `Business: ${businessDescription}` : ""}
          
          Keep the same structure but generate fresh, compelling copy.
          Return JSON matching the current structure.`,
        },
        {
          role: "user",
          content: `Current content: ${JSON.stringify(currentContent)}
          
          Generate new, improved content for this section.`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return result;
  } catch (e) {
    console.error("Section regeneration error:", e);
    throw e;
  }
}

export async function generateContentVariations(
  type: string,
  prompt: string,
  brandPersonality?: string
): Promise<string[]> {
  const typeDescriptions: Record<string, string> = {
    headline: "attention-grabbing headlines (5-10 words each)",
    body: "compelling body copy paragraphs (2-3 sentences each)",
    cta: "call-to-action button text (2-5 words each)",
    about: "about section content (2-3 paragraphs)",
  };

  try {
    const response = await getClient().chat.completions.create({
      model: getModel(),
      messages: [
        {
          role: "system",
          content: `You are an expert copywriter. Generate 3-5 variations of ${typeDescriptions[type] || "content"}.
          ${brandPersonality ? `Brand voice: ${brandPersonality}` : ""}
          
          Return JSON with a "content" array of strings, each being a variation.`,
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || '{"content":[]}');
    return result.content || [];
  } catch (e) {
    console.error("Content variations generation error:", e);
    throw e;
  }
}

export async function optimizeSEO(
  title: string,
  description: string,
  content: string
): Promise<{ title: string; description: string; keywords: string }> {
  try {
    const response = await getClient().chat.completions.create({
      model: getModel(),
      messages: [
        {
          role: "system",
          content: `You are an SEO expert. Optimize the following content for search engines.
          
          Return JSON with:
          - title: Optimized page title (50-60 characters)
          - description: Meta description (150-160 characters)
          - keywords: Comma-separated list of relevant keywords`,
        },
        {
          role: "user",
          content: `Current title: ${title}
          Current description: ${description}
          Page content: ${content}`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return result;
  } catch (e) {
    console.error("SEO optimization error:", e);
    throw e;
  }
}
