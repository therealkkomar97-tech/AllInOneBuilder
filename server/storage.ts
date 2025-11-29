import {
  users,
  projects,
  brandKits,
  sections,
  automations,
  contentHistory,
  type User,
  type UpsertUser,
  type Project,
  type InsertProject,
  type BrandKit,
  type InsertBrandKit,
  type Section,
  type InsertSection,
  type Automation,
  type InsertAutomation,
  type ContentHistory,
  type InsertContentHistory,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Project operations
  getProjects(userId: string): Promise<Project[]>;
  getProject(id: string): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: string, project: Partial<InsertProject>): Promise<Project | undefined>;
  deleteProject(id: string): Promise<void>;
  
  // Brand Kit operations
  getBrandKits(userId: string): Promise<BrandKit[]>;
  getBrandKit(id: string): Promise<BrandKit | undefined>;
  createBrandKit(brandKit: InsertBrandKit): Promise<BrandKit>;
  updateBrandKit(id: string, brandKit: Partial<InsertBrandKit>): Promise<BrandKit | undefined>;
  deleteBrandKit(id: string): Promise<void>;
  
  // Section operations
  getSections(projectId: string): Promise<Section[]>;
  getSection(id: string): Promise<Section | undefined>;
  createSection(section: InsertSection): Promise<Section>;
  updateSection(id: string, section: Partial<InsertSection>): Promise<Section | undefined>;
  deleteSection(id: string): Promise<void>;
  
  // Automation operations
  getAutomations(userId: string): Promise<Automation[]>;
  getAutomation(id: string): Promise<Automation | undefined>;
  createAutomation(automation: InsertAutomation): Promise<Automation>;
  updateAutomation(id: string, automation: Partial<InsertAutomation>): Promise<Automation | undefined>;
  deleteAutomation(id: string): Promise<void>;
  
  // Content History operations
  getContentHistory(projectId: string): Promise<ContentHistory[]>;
  createContentHistory(history: InsertContentHistory): Promise<ContentHistory>;
}

export class DatabaseStorage implements IStorage {
  // User operations (mandatory for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Project operations
  async getProjects(userId: string): Promise<Project[]> {
    return await db
      .select()
      .from(projects)
      .where(eq(projects.userId, userId))
      .orderBy(desc(projects.updatedAt));
  }

  async getProject(id: string): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project;
  }

  async createProject(project: InsertProject): Promise<Project> {
    const [newProject] = await db.insert(projects).values(project).returning();
    return newProject;
  }

  async updateProject(id: string, project: Partial<InsertProject>): Promise<Project | undefined> {
    const [updated] = await db
      .update(projects)
      .set({ ...project, updatedAt: new Date() })
      .where(eq(projects.id, id))
      .returning();
    return updated;
  }

  async deleteProject(id: string): Promise<void> {
    // Delete related sections first
    await db.delete(sections).where(eq(sections.projectId, id));
    // Delete related automations
    await db.delete(automations).where(eq(automations.projectId, id));
    // Delete related content history
    await db.delete(contentHistory).where(eq(contentHistory.projectId, id));
    // Delete the project
    await db.delete(projects).where(eq(projects.id, id));
  }

  // Brand Kit operations
  async getBrandKits(userId: string): Promise<BrandKit[]> {
    return await db
      .select()
      .from(brandKits)
      .where(eq(brandKits.userId, userId))
      .orderBy(desc(brandKits.updatedAt));
  }

  async getBrandKit(id: string): Promise<BrandKit | undefined> {
    const [brandKit] = await db.select().from(brandKits).where(eq(brandKits.id, id));
    return brandKit;
  }

  async createBrandKit(brandKit: InsertBrandKit): Promise<BrandKit> {
    const [newBrandKit] = await db.insert(brandKits).values(brandKit).returning();
    return newBrandKit;
  }

  async updateBrandKit(id: string, brandKit: Partial<InsertBrandKit>): Promise<BrandKit | undefined> {
    const [updated] = await db
      .update(brandKits)
      .set({ ...brandKit, updatedAt: new Date() })
      .where(eq(brandKits.id, id))
      .returning();
    return updated;
  }

  async deleteBrandKit(id: string): Promise<void> {
    await db.delete(brandKits).where(eq(brandKits.id, id));
  }

  // Section operations
  async getSections(projectId: string): Promise<Section[]> {
    return await db
      .select()
      .from(sections)
      .where(eq(sections.projectId, projectId))
      .orderBy(sections.order);
  }

  async getSection(id: string): Promise<Section | undefined> {
    const [section] = await db.select().from(sections).where(eq(sections.id, id));
    return section;
  }

  async createSection(section: InsertSection): Promise<Section> {
    const [newSection] = await db.insert(sections).values(section).returning();
    return newSection;
  }

  async updateSection(id: string, section: Partial<InsertSection>): Promise<Section | undefined> {
    const [updated] = await db
      .update(sections)
      .set({ ...section, updatedAt: new Date() })
      .where(eq(sections.id, id))
      .returning();
    return updated;
  }

  async deleteSection(id: string): Promise<void> {
    await db.delete(sections).where(eq(sections.id, id));
  }

  // Automation operations
  async getAutomations(userId: string): Promise<Automation[]> {
    return await db
      .select()
      .from(automations)
      .where(eq(automations.userId, userId))
      .orderBy(desc(automations.updatedAt));
  }

  async getAutomation(id: string): Promise<Automation | undefined> {
    const [automation] = await db.select().from(automations).where(eq(automations.id, id));
    return automation;
  }

  async createAutomation(automation: InsertAutomation): Promise<Automation> {
    const [newAutomation] = await db.insert(automations).values(automation).returning();
    return newAutomation;
  }

  async updateAutomation(id: string, automation: Partial<InsertAutomation>): Promise<Automation | undefined> {
    const [updated] = await db
      .update(automations)
      .set({ ...automation, updatedAt: new Date() })
      .where(eq(automations.id, id))
      .returning();
    return updated;
  }

  async deleteAutomation(id: string): Promise<void> {
    await db.delete(automations).where(eq(automations.id, id));
  }

  // Content History operations
  async getContentHistory(projectId: string): Promise<ContentHistory[]> {
    return await db
      .select()
      .from(contentHistory)
      .where(eq(contentHistory.projectId, projectId))
      .orderBy(desc(contentHistory.createdAt));
  }

  async createContentHistory(history: InsertContentHistory): Promise<ContentHistory> {
    const [newHistory] = await db.insert(contentHistory).values(history).returning();
    return newHistory;
  }
}

export const storage = new DatabaseStorage();
