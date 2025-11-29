import { sql, relations } from "drizzle-orm";
import {
  pgTable,
  text,
  varchar,
  timestamp,
  jsonb,
  boolean,
  index,
  integer,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)]
);

// Users table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Brand Kit schema
export const brandKits = pgTable("brand_kits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: varchar("name").notNull(),
  primaryColor: varchar("primary_color").notNull(),
  secondaryColor: varchar("secondary_color").notNull(),
  accentColor: varchar("accent_color").notNull(),
  backgroundColor: varchar("background_color").notNull(),
  textColor: varchar("text_color").notNull(),
  headingFont: varchar("heading_font").notNull(),
  bodyFont: varchar("body_font").notNull(),
  brandPersonality: text("brand_personality"),
  logoPrompt: text("logo_prompt"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Website Projects
export const projects = pgTable("projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: varchar("name").notNull(),
  description: text("description"),
  templateType: varchar("template_type").notNull(), // landing, portfolio, service
  brandKitId: varchar("brand_kit_id").references(() => brandKits.id),
  status: varchar("status").notNull().default("draft"), // draft, published, archived
  seoTitle: varchar("seo_title"),
  seoDescription: text("seo_description"),
  seoKeywords: text("seo_keywords"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Website Sections (hero, features, pricing, contact, etc.)
export const sections = pgTable("sections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull().references(() => projects.id),
  type: varchar("type").notNull(), // hero, features, pricing, about, contact, testimonials, cta
  order: integer("order").notNull().default(0),
  content: jsonb("content").notNull(), // Flexible JSON for section-specific data
  isVisible: boolean("is_visible").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Automations for scheduled content updates
export const automations = pgTable("automations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull().references(() => projects.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: varchar("name").notNull(),
  triggerType: varchar("trigger_type").notNull(), // scheduled, manual
  schedule: varchar("schedule"), // cron expression
  actionType: varchar("action_type").notNull(), // regenerate_content, update_seo, publish
  actionConfig: jsonb("action_config"), // action-specific configuration
  isActive: boolean("is_active").notNull().default(true),
  lastRunAt: timestamp("last_run_at"),
  nextRunAt: timestamp("next_run_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Generated Content History
export const contentHistory = pgTable("content_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull().references(() => projects.id),
  sectionId: varchar("section_id").references(() => sections.id),
  contentType: varchar("content_type").notNull(), // headline, body, cta, full_section
  originalContent: text("original_content"),
  generatedContent: text("generated_content").notNull(),
  prompt: text("prompt"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  projects: many(projects),
  brandKits: many(brandKits),
  automations: many(automations),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  user: one(users, {
    fields: [projects.userId],
    references: [users.id],
  }),
  brandKit: one(brandKits, {
    fields: [projects.brandKitId],
    references: [brandKits.id],
  }),
  sections: many(sections),
  automations: many(automations),
  contentHistory: many(contentHistory),
}));

export const brandKitsRelations = relations(brandKits, ({ one, many }) => ({
  user: one(users, {
    fields: [brandKits.userId],
    references: [users.id],
  }),
  projects: many(projects),
}));

export const sectionsRelations = relations(sections, ({ one, many }) => ({
  project: one(projects, {
    fields: [sections.projectId],
    references: [projects.id],
  }),
  contentHistory: many(contentHistory),
}));

export const automationsRelations = relations(automations, ({ one }) => ({
  project: one(projects, {
    fields: [automations.projectId],
    references: [projects.id],
  }),
  user: one(users, {
    fields: [automations.userId],
    references: [users.id],
  }),
}));

export const contentHistoryRelations = relations(contentHistory, ({ one }) => ({
  project: one(projects, {
    fields: [contentHistory.projectId],
    references: [projects.id],
  }),
  section: one(sections, {
    fields: [contentHistory.sectionId],
    references: [sections.id],
  }),
}));

// Zod Schemas for validation
export const insertUserSchema = createInsertSchema(users).omit({
  createdAt: true,
  updatedAt: true,
});

export const insertBrandKitSchema = createInsertSchema(brandKits).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSectionSchema = createInsertSchema(sections).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAutomationSchema = createInsertSchema(automations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  lastRunAt: true,
  nextRunAt: true,
});

export const insertContentHistorySchema = createInsertSchema(contentHistory).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type UpsertUser = typeof users.$inferInsert;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type BrandKit = typeof brandKits.$inferSelect;
export type InsertBrandKit = z.infer<typeof insertBrandKitSchema>;

export type Project = typeof projects.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;

export type Section = typeof sections.$inferSelect;
export type InsertSection = z.infer<typeof insertSectionSchema>;

export type Automation = typeof automations.$inferSelect;
export type InsertAutomation = z.infer<typeof insertAutomationSchema>;

export type ContentHistory = typeof contentHistory.$inferSelect;
export type InsertContentHistory = z.infer<typeof insertContentHistorySchema>;

// Section Content Types
export interface HeroContent {
  headline: string;
  subheadline: string;
  ctaText: string;
  ctaLink: string;
  backgroundImage?: string;
}

export interface FeatureItem {
  title: string;
  description: string;
  icon?: string;
}

export interface FeaturesContent {
  title: string;
  subtitle?: string;
  features: FeatureItem[];
}

export interface PricingTier {
  name: string;
  price: string;
  period: string;
  features: string[];
  ctaText: string;
  isPopular?: boolean;
}

export interface PricingContent {
  title: string;
  subtitle?: string;
  tiers: PricingTier[];
}

export interface AboutContent {
  title: string;
  description: string;
  image?: string;
  stats?: { label: string; value: string }[];
}

export interface ContactContent {
  title: string;
  subtitle?: string;
  email?: string;
  phone?: string;
  address?: string;
  showForm: boolean;
}

export interface TestimonialItem {
  quote: string;
  author: string;
  role: string;
  avatar?: string;
}

export interface TestimonialsContent {
  title: string;
  testimonials: TestimonialItem[];
}

export interface CTAContent {
  title: string;
  subtitle?: string;
  buttonText: string;
  buttonLink: string;
}

export type SectionContent = 
  | HeroContent
  | FeaturesContent
  | PricingContent
  | AboutContent
  | ContactContent
  | TestimonialsContent
  | CTAContent;
