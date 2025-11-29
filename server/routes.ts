import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { isAuthenticated, setupAuth } from "./replitAuth";
import {
  generateBrandKit,
  generateWebsiteContent,
  regenerateSectionContent,
  generateContentVariations,
} from "./openai";
import {
  insertBrandKitSchema,
  insertProjectSchema,
  insertSectionSchema,
  insertAutomationSchema,
} from "@shared/schema";
import { z } from "zod";

// Helper to get user ID from request
function getUserId(req: Request): string {
  const user = req.user as any;
  return user?.claims?.sub || "";
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup authentication
  await setupAuth(app);

  // User routes
  app.get("/api/auth/user", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // =====================
  // Project Routes
  // =====================
  
  app.get("/api/projects", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const projects = await storage.getProjects(userId);
      res.json(projects);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/projects/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      // Verify ownership
      const userId = getUserId(req);
      if (project.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      res.json(project);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/projects/generate", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const { name, description, templateType, businessDescription, targetAudience, brandKitId, generateNewBrandKit } = req.body;

      let finalBrandKitId = brandKitId;

      // Generate brand kit if requested
      if (generateNewBrandKit && businessDescription) {
        try {
          const generatedBrandKit = await generateBrandKit(businessDescription);
          const newBrandKit = await storage.createBrandKit({
            userId,
            name: generatedBrandKit.name || `${name} Brand Kit`,
            primaryColor: generatedBrandKit.primaryColor || "#3B82F6",
            secondaryColor: generatedBrandKit.secondaryColor || "#6366F1",
            accentColor: generatedBrandKit.accentColor || "#8B5CF6",
            backgroundColor: generatedBrandKit.backgroundColor || "#FFFFFF",
            textColor: generatedBrandKit.textColor || "#1F2937",
            headingFont: generatedBrandKit.headingFont || "Space Grotesk",
            bodyFont: generatedBrandKit.bodyFont || "Inter",
            brandPersonality: generatedBrandKit.brandPersonality,
            logoPrompt: generatedBrandKit.logoPrompt,
          });
          finalBrandKitId = newBrandKit.id;
        } catch (aiError) {
          console.error("AI brand kit generation failed:", aiError);
          // Continue without brand kit generation
        }
      }

      // Create the project
      const project = await storage.createProject({
        userId,
        name,
        description,
        templateType,
        brandKitId: finalBrandKitId || null,
        status: "draft",
      });

      // Generate website content with AI
      let websiteContent;
      try {
        const brandKit = finalBrandKitId ? await storage.getBrandKit(finalBrandKitId) : null;
        websiteContent = await generateWebsiteContent(
          businessDescription || description || name,
          templateType,
          targetAudience,
          brandKit?.brandPersonality || undefined
        );
      } catch (aiError) {
        console.error("AI content generation failed:", aiError);
        // Create default content
        websiteContent = {
          hero: {
            headline: `Welcome to ${name}`,
            subheadline: description || "Your compelling subheadline goes here",
            ctaText: "Get Started",
            ctaLink: "#contact",
          },
          features: {
            title: "Our Features",
            subtitle: "What makes us different",
            features: [
              { title: "Feature 1", description: "Description of feature 1", icon: "Star" },
              { title: "Feature 2", description: "Description of feature 2", icon: "Zap" },
              { title: "Feature 3", description: "Description of feature 3", icon: "Shield" },
            ],
          },
          about: {
            title: "About Us",
            description: businessDescription || "Tell your story here.",
          },
          contact: {
            title: "Get in Touch",
            subtitle: "We'd love to hear from you",
            email: "hello@example.com",
            showForm: true,
          },
          cta: {
            title: "Ready to Get Started?",
            subtitle: "Join us today",
            buttonText: "Contact Us",
            buttonLink: "#contact",
          },
        };
      }

      // Create sections from generated content
      const sectionTypes = ["hero", "features", "about", "cta", "contact"];
      const sectionData: Record<string, any> = {
        hero: websiteContent.hero,
        features: websiteContent.features,
        about: websiteContent.about,
        contact: websiteContent.contact,
        cta: websiteContent.cta,
      };

      for (let i = 0; i < sectionTypes.length; i++) {
        const type = sectionTypes[i];
        await storage.createSection({
          projectId: project.id,
          type,
          order: i,
          content: sectionData[type] || {},
          isVisible: true,
        });
      }

      res.json(project);
    } catch (error: any) {
      console.error("Project generation error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/projects", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const validatedData = insertProjectSchema.parse({ ...req.body, userId });
      const project = await storage.createProject(validatedData);
      res.json(project);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: error.message });
    }
  });

  app.patch("/api/projects/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      const userId = getUserId(req);
      if (project.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      const updated = await storage.updateProject(req.params.id, req.body);
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/projects/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      const userId = getUserId(req);
      if (project.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      await storage.deleteProject(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // =====================
  // Section Routes
  // =====================

  app.get("/api/projects/:projectId/sections", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const project = await storage.getProject(req.params.projectId);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      const userId = getUserId(req);
      if (project.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      const sections = await storage.getSections(req.params.projectId);
      res.json(sections);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/projects/:projectId/sections", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const project = await storage.getProject(req.params.projectId);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      const userId = getUserId(req);
      if (project.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      const existingSections = await storage.getSections(req.params.projectId);
      const maxOrder = existingSections.reduce((max, s) => Math.max(max, s.order), -1);

      const { type } = req.body;
      
      // Generate default content for the section type
      const defaultContent: Record<string, any> = {
        hero: { headline: "Your Headline", subheadline: "Your subheadline", ctaText: "Get Started", ctaLink: "#" },
        features: { title: "Features", subtitle: "What we offer", features: [] },
        about: { title: "About Us", description: "Tell your story" },
        contact: { title: "Contact", subtitle: "Get in touch", email: "", showForm: true },
        testimonials: { title: "Testimonials", testimonials: [] },
        pricing: { title: "Pricing", subtitle: "Choose your plan", tiers: [] },
        cta: { title: "Ready to Start?", subtitle: "Join us today", buttonText: "Get Started", buttonLink: "#" },
      };

      const section = await storage.createSection({
        projectId: req.params.projectId,
        type,
        order: maxOrder + 1,
        content: defaultContent[type] || {},
        isVisible: true,
      });

      res.json(section);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.patch("/api/sections/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const section = await storage.getSection(req.params.id);
      if (!section) {
        return res.status(404).json({ message: "Section not found" });
      }
      const project = await storage.getProject(section.projectId);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      const userId = getUserId(req);
      if (project.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      const updated = await storage.updateSection(req.params.id, req.body);
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/sections/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const section = await storage.getSection(req.params.id);
      if (!section) {
        return res.status(404).json({ message: "Section not found" });
      }
      const project = await storage.getProject(section.projectId);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      const userId = getUserId(req);
      if (project.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      await storage.deleteSection(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/sections/:id/regenerate", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const section = await storage.getSection(req.params.id);
      if (!section) {
        return res.status(404).json({ message: "Section not found" });
      }
      const project = await storage.getProject(section.projectId);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      const userId = getUserId(req);
      if (project.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      // Get brand kit for personality
      const brandKit = project.brandKitId ? await storage.getBrandKit(project.brandKitId) : null;

      // Regenerate content
      const newContent = await regenerateSectionContent(
        section.type,
        section.content,
        project.description || project.name,
        brandKit?.brandPersonality || undefined
      );

      // Save to history
      await storage.createContentHistory({
        projectId: project.id,
        sectionId: section.id,
        contentType: section.type,
        originalContent: JSON.stringify(section.content),
        generatedContent: JSON.stringify(newContent),
        prompt: `Regenerate ${section.type} section`,
      });

      // Update section
      const updated = await storage.updateSection(req.params.id, { content: newContent });
      res.json(updated);
    } catch (error: any) {
      console.error("Section regeneration error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // =====================
  // Brand Kit Routes
  // =====================

  app.get("/api/brand-kits", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const brandKits = await storage.getBrandKits(userId);
      res.json(brandKits);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/brand-kits/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const brandKit = await storage.getBrandKit(req.params.id);
      if (!brandKit) {
        return res.status(404).json({ message: "Brand kit not found" });
      }
      const userId = getUserId(req);
      if (brandKit.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      res.json(brandKit);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/brand-kits/generate", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { businessDescription } = req.body;
      if (!businessDescription) {
        return res.status(400).json({ message: "Business description is required" });
      }
      const generated = await generateBrandKit(businessDescription);
      res.json(generated);
    } catch (error: any) {
      console.error("Brand kit generation error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/brand-kits", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const validatedData = insertBrandKitSchema.parse({ ...req.body, userId });
      const brandKit = await storage.createBrandKit(validatedData);
      res.json(brandKit);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: error.message });
    }
  });

  app.patch("/api/brand-kits/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const brandKit = await storage.getBrandKit(req.params.id);
      if (!brandKit) {
        return res.status(404).json({ message: "Brand kit not found" });
      }
      const userId = getUserId(req);
      if (brandKit.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      const updated = await storage.updateBrandKit(req.params.id, req.body);
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/brand-kits/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const brandKit = await storage.getBrandKit(req.params.id);
      if (!brandKit) {
        return res.status(404).json({ message: "Brand kit not found" });
      }
      const userId = getUserId(req);
      if (brandKit.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      await storage.deleteBrandKit(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // =====================
  // Automation Routes
  // =====================

  app.get("/api/automations", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const automations = await storage.getAutomations(userId);
      res.json(automations);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/automations/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const automation = await storage.getAutomation(req.params.id);
      if (!automation) {
        return res.status(404).json({ message: "Automation not found" });
      }
      const userId = getUserId(req);
      if (automation.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      res.json(automation);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/automations", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const validatedData = insertAutomationSchema.parse({ ...req.body, userId });
      const automation = await storage.createAutomation(validatedData);
      res.json(automation);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: error.message });
    }
  });

  app.patch("/api/automations/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const automation = await storage.getAutomation(req.params.id);
      if (!automation) {
        return res.status(404).json({ message: "Automation not found" });
      }
      const userId = getUserId(req);
      if (automation.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      const updated = await storage.updateAutomation(req.params.id, req.body);
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/automations/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const automation = await storage.getAutomation(req.params.id);
      if (!automation) {
        return res.status(404).json({ message: "Automation not found" });
      }
      const userId = getUserId(req);
      if (automation.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      await storage.deleteAutomation(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/automations/:id/run", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const automation = await storage.getAutomation(req.params.id);
      if (!automation) {
        return res.status(404).json({ message: "Automation not found" });
      }
      const userId = getUserId(req);
      if (automation.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      // Execute the automation based on action type
      const project = await storage.getProject(automation.projectId);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }

      switch (automation.actionType) {
        case "regenerate_content":
          // Regenerate all sections
          const sections = await storage.getSections(project.id);
          const brandKit = project.brandKitId ? await storage.getBrandKit(project.brandKitId) : null;
          
          for (const section of sections) {
            try {
              const newContent = await regenerateSectionContent(
                section.type,
                section.content,
                project.description || project.name,
                brandKit?.brandPersonality || undefined
              );
              await storage.updateSection(section.id, { content: newContent });
            } catch (e) {
              console.error(`Failed to regenerate section ${section.id}:`, e);
            }
          }
          break;
        case "publish":
          await storage.updateProject(project.id, { status: "published" });
          break;
        default:
          // Other action types can be added here
          break;
      }

      // Update last run time
      await storage.updateAutomation(automation.id, { lastRunAt: new Date() });
      
      res.json({ success: true, message: `Automation "${automation.name}" executed successfully` });
    } catch (error: any) {
      console.error("Automation run error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // =====================
  // Content Generation Routes
  // =====================

  app.post("/api/content/generate", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { type, prompt, projectId } = req.body;
      
      if (!type || !prompt) {
        return res.status(400).json({ message: "Type and prompt are required" });
      }

      let brandPersonality;
      if (projectId) {
        const project = await storage.getProject(projectId);
        if (project?.brandKitId) {
          const brandKit = await storage.getBrandKit(project.brandKitId);
          brandPersonality = brandKit?.brandPersonality || undefined;
        }
      }

      const content = await generateContentVariations(type, prompt, brandPersonality);
      res.json({ content });
    } catch (error: any) {
      console.error("Content generation error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // =====================
  // Export Route (placeholder)
  // =====================

  app.get("/api/projects/:id/export", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      const userId = getUserId(req);
      if (project.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      // For now, return a simple HTML file
      // In a full implementation, this would generate a complete static site
      const sections = await storage.getSections(project.id);
      const brandKit = project.brandKitId ? await storage.getBrandKit(project.brandKitId) : null;

      const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${project.seoTitle || project.name}</title>
  <meta name="description" content="${project.seoDescription || project.description || ''}">
  <style>
    body { font-family: ${brandKit?.bodyFont || 'system-ui'}, sans-serif; margin: 0; }
    h1, h2, h3 { font-family: ${brandKit?.headingFont || 'system-ui'}, sans-serif; }
    :root {
      --primary: ${brandKit?.primaryColor || '#3B82F6'};
      --secondary: ${brandKit?.secondaryColor || '#6366F1'};
      --accent: ${brandKit?.accentColor || '#8B5CF6'};
      --background: ${brandKit?.backgroundColor || '#FFFFFF'};
      --text: ${brandKit?.textColor || '#1F2937'};
    }
    body { background: var(--background); color: var(--text); }
  </style>
</head>
<body>
  ${sections.map(s => `<section data-type="${s.type}">${JSON.stringify(s.content)}</section>`).join('\n')}
</body>
</html>`;

      res.setHeader('Content-Type', 'text/html');
      res.setHeader('Content-Disposition', `attachment; filename="${project.name}.html"`);
      res.send(html);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  return httpServer;
}
