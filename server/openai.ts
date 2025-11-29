import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024
let openai: OpenAI | null = null;
const HAS_API_KEY = !!process.env.OPENAI_API_KEY;

function getOpenAI(): OpenAI {
  if (!openai) {
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY || "sk-demo" });
  }
  return openai;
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
  if (!HAS_API_KEY) {
    // Return a professional demo brand kit
    return {
      name: "Professional Brand",
      primaryColor: "#3B82F6",
      secondaryColor: "#6366F1",
      accentColor: "#8B5CF6",
      backgroundColor: "#FFFFFF",
      textColor: "#1F2937",
      headingFont: "Space Grotesk",
      bodyFont: "Inter",
      brandPersonality: "Modern, professional, and innovative. We focus on delivering high-quality solutions with attention to detail.",
      logoPrompt: "A minimalist geometric logo representing growth and innovation",
    };
  }

  try {
    const response = await getOpenAI().chat.completions.create({
      model: "gpt-4o",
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
    // Fallback to demo brand kit if API fails
    return {
      name: "Professional Brand",
      primaryColor: "#3B82F6",
      secondaryColor: "#6366F1",
      accentColor: "#8B5CF6",
      backgroundColor: "#FFFFFF",
      textColor: "#1F2937",
      headingFont: "Space Grotesk",
      bodyFont: "Inter",
      brandPersonality: "Modern, professional, and innovative. We focus on delivering high-quality solutions with attention to detail.",
      logoPrompt: "A minimalist geometric logo representing growth and innovation",
    };
  }
}

export async function generateWebsiteContent(
  businessDescription: string,
  templateType: string,
  targetAudience?: string,
  brandPersonality?: string
): Promise<WebsiteContent> {
  // Demo content for when API key is not available
  const demoContent: WebsiteContent = {
    hero: {
      headline: "Welcome to Your Business",
      subheadline: "Deliver exceptional value to your customers with our comprehensive solutions.",
      ctaText: "Get Started",
      ctaLink: "#contact",
    },
    features: {
      title: "Why Choose Us",
      subtitle: "We deliver results that matter",
      features: [
        { title: "Expert Team", description: "Years of experience in our field", icon: "Users" },
        { title: "Quality First", description: "We never compromise on quality", icon: "Star" },
        { title: "24/7 Support", description: "Always here when you need us", icon: "Zap" },
      ],
    },
    about: {
      title: "Our Story",
      description: "We're passionate about delivering the best solutions to our customers. Our team combines expertise, creativity, and dedication to help you achieve your goals.",
    },
    contact: {
      title: "Get in Touch",
      subtitle: "We'd love to hear from you",
      email: "hello@example.com",
      showForm: true,
    },
    cta: {
      title: "Ready to Transform Your Business?",
      subtitle: "Join thousands of satisfied customers",
      buttonText: "Start Your Journey",
      buttonLink: "#contact",
    },
  };

  if (!HAS_API_KEY) {
    return demoContent;
  }

  try {
    const response = await getOpenAI().chat.completions.create({
      model: "gpt-4o",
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
    return demoContent;
  }
}

export async function regenerateSectionContent(
  sectionType: string,
  currentContent: any,
  businessDescription?: string,
  brandPersonality?: string
): Promise<any> {
  // Return slightly modified content if no API key
  if (!HAS_API_KEY) {
    return {
      ...currentContent,
      timestamp: new Date().toISOString(),
    };
  }

  try {
    const response = await getOpenAI().chat.completions.create({
      model: "gpt-4o",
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
    return {
      ...currentContent,
      timestamp: new Date().toISOString(),
    };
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

  // Demo variations for when API key is not available
  const demoVariations: Record<string, string[]> = {
    headline: [
      "Transform Your Business Today",
      "Unlock Your Full Potential",
      "Experience the Difference",
      "Take Your Success Further",
      "Elevate Your Brand",
    ],
    body: [
      "We provide innovative solutions designed to help your business grow and succeed in today's competitive market.",
      "Our team of experts is dedicated to delivering exceptional results that exceed your expectations.",
      "With our comprehensive approach, we ensure your success from start to finish.",
      "We combine cutting-edge technology with personalized service to meet your unique needs.",
      "Your success is our mission, and we're committed to helping you achieve your goals.",
    ],
    cta: [
      "Get Started Now",
      "Learn More",
      "Join Us Today",
      "Take Action",
      "Explore Now",
    ],
    about: [
      "We're a team of passionate professionals dedicated to delivering exceptional value to our clients.",
      "With years of industry expertise, we've helped thousands of businesses achieve their goals.",
      "Our commitment to quality and innovation sets us apart in the marketplace.",
      "We believe in building lasting relationships based on trust and mutual success.",
      "Founded on principles of excellence, we continue to push boundaries and drive innovation.",
    ],
  };

  if (!HAS_API_KEY) {
    return demoVariations[type] || [
      "Professional Option 1",
      "Professional Option 2",
      "Professional Option 3",
      "Professional Option 4",
      "Professional Option 5",
    ];
  }

  try {
    const response = await getOpenAI().chat.completions.create({
      model: "gpt-4o",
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
    return demoVariations[type] || [];
  }
}

export async function optimizeSEO(
  title: string,
  description: string,
  content: string
): Promise<{ title: string; description: string; keywords: string }> {
  // Demo SEO suggestions
  const demoSEO = {
    title: title || "Professional Services | Your Company",
    description: description || "Discover how we help businesses achieve their goals with innovative solutions and expert guidance.",
    keywords: "business, solutions, services, professional, quality, innovation",
  };

  if (!HAS_API_KEY) {
    return demoSEO;
  }

  try {
    const response = await getOpenAI().chat.completions.create({
      model: "gpt-4o",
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
    return demoSEO;
  }
}
