import {
  users,
  properties,
  appointments,
  inquiries,
  type User,
  type UpsertUser,
  type Property,
  type InsertProperty,
  type Appointment,
  type InsertAppointment,
  type Inquiry,
  type InsertInquiry,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, asc, like, gte, lte, sql, ilike } from "drizzle-orm";

export interface IStorage {
  // User operations - mandatory for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Property operations
  getProperties(filters?: {
    location?: string;
    propertyType?: string;
    minPrice?: number;
    maxPrice?: number;
    bedrooms?: number;
    bathrooms?: number;
    listingType?: string;
    limit?: number;
    offset?: number;
  }): Promise<Property[]>;
  getProperty(id: string): Promise<Property | undefined>;
  getPropertyWithDetails(id: string): Promise<Property & { agent?: User; owner?: User } | undefined>;
  createProperty(property: InsertProperty): Promise<Property>;
  updateProperty(id: string, property: Partial<InsertProperty>): Promise<Property | undefined>;
  deleteProperty(id: string): Promise<boolean>;
  getFeaturedProperties(): Promise<Property[]>;
  getUserProperties(userId: string): Promise<Property[]>;
  
  // Agent operations
  getAgents(): Promise<User[]>;
  getAgent(id: string): Promise<User | undefined>;
  getTopAgents(): Promise<User[]>;
  
  // Appointment operations
  getAppointments(filters?: {
    agentId?: string;
    clientId?: string;
    propertyId?: string;
    status?: string;
    date?: Date;
  }): Promise<Appointment[]>;
  getAppointment(id: string): Promise<Appointment | undefined>;
  createAppointment(appointment: InsertAppointment): Promise<Appointment>;
  updateAppointment(id: string, appointment: Partial<InsertAppointment>): Promise<Appointment | undefined>;
  deleteAppointment(id: string): Promise<boolean>;
  
  // Inquiry operations
  getInquiries(filters?: {
    agentId?: string;
    propertyId?: string;
    status?: string;
  }): Promise<Inquiry[]>;
  createInquiry(inquiry: InsertInquiry): Promise<Inquiry>;
  updateInquiry(id: string, inquiry: Partial<InsertInquiry>): Promise<Inquiry | undefined>;
}

export class DatabaseStorage implements IStorage {
  // User operations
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

  // Property operations
  async getProperties(filters?: {
    location?: string;
    propertyType?: string;
    minPrice?: number;
    maxPrice?: number;
    bedrooms?: number;
    bathrooms?: number;
    listingType?: string;
    limit?: number;
    offset?: number;
  }): Promise<Property[]> {
    let query = db.select().from(properties);
    
    const conditions = [];
    
    if (filters?.location) {
      conditions.push(
        sql`${properties.city} ILIKE ${'%' + filters.location + '%'} OR 
            ${properties.address} ILIKE ${'%' + filters.location + '%'} OR 
            ${properties.state} ILIKE ${'%' + filters.location + '%'}`
      );
    }
    
    if (filters?.propertyType) {
      conditions.push(eq(properties.propertyType, filters.propertyType));
    }
    
    if (filters?.minPrice) {
      conditions.push(gte(properties.price, filters.minPrice.toString()));
    }
    
    if (filters?.maxPrice) {
      conditions.push(lte(properties.price, filters.maxPrice.toString()));
    }
    
    if (filters?.bedrooms) {
      conditions.push(eq(properties.bedrooms, filters.bedrooms));
    }
    
    if (filters?.bathrooms) {
      conditions.push(gte(properties.bathrooms, filters.bathrooms.toString()));
    }
    
    if (filters?.listingType) {
      conditions.push(eq(properties.listingType, filters.listingType));
    }
    
    conditions.push(eq(properties.status, "active"));
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    query = query.orderBy(desc(properties.createdAt));
    
    if (filters?.limit) {
      query = query.limit(filters.limit);
    }
    
    if (filters?.offset) {
      query = query.offset(filters.offset);
    }
    
    return await query;
  }

  async getProperty(id: string): Promise<Property | undefined> {
    const [property] = await db.select().from(properties).where(eq(properties.id, id));
    return property;
  }

  async getPropertyWithDetails(id: string): Promise<Property & { agent?: User; owner?: User } | undefined> {
    const result = await db
      .select({
        property: properties,
        agent: users,
      })
      .from(properties)
      .leftJoin(users, eq(properties.agentId, users.id))
      .where(eq(properties.id, id));
    
    if (result.length === 0) return undefined;
    
    return {
      ...result[0].property,
      agent: result[0].agent || undefined,
    };
  }

  async createProperty(property: InsertProperty): Promise<Property> {
    const [newProperty] = await db.insert(properties).values(property).returning();
    return newProperty;
  }

  async updateProperty(id: string, property: Partial<InsertProperty>): Promise<Property | undefined> {
    const [updatedProperty] = await db
      .update(properties)
      .set({ ...property, updatedAt: new Date() })
      .where(eq(properties.id, id))
      .returning();
    return updatedProperty;
  }

  async deleteProperty(id: string): Promise<boolean> {
    const result = await db.delete(properties).where(eq(properties.id, id));
    return result.rowCount > 0;
  }

  async getFeaturedProperties(): Promise<Property[]> {
    return await db
      .select()
      .from(properties)
      .where(and(eq(properties.featured, true), eq(properties.status, "active")))
      .orderBy(desc(properties.createdAt))
      .limit(6);
  }

  async getUserProperties(userId: string): Promise<Property[]> {
    return await db
      .select()
      .from(properties)
      .where(eq(properties.ownerId, userId))
      .orderBy(desc(properties.createdAt));
  }

  // Agent operations
  async getAgents(): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(eq(users.isAgent, true))
      .orderBy(desc(users.salesCount));
  }

  async getAgent(id: string): Promise<User | undefined> {
    const [agent] = await db
      .select()
      .from(users)
      .where(and(eq(users.id, id), eq(users.isAgent, true)));
    return agent;
  }

  async getTopAgents(): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(eq(users.isAgent, true))
      .orderBy(desc(users.salesCount), desc(users.rating))
      .limit(4);
  }

  // Appointment operations
  async getAppointments(filters?: {
    agentId?: string;
    clientId?: string;
    propertyId?: string;
    status?: string;
    date?: Date;
  }): Promise<Appointment[]> {
    let query = db.select().from(appointments);
    
    const conditions = [];
    
    if (filters?.agentId) {
      conditions.push(eq(appointments.agentId, filters.agentId));
    }
    
    if (filters?.clientId) {
      conditions.push(eq(appointments.clientId, filters.clientId));
    }
    
    if (filters?.propertyId) {
      conditions.push(eq(appointments.propertyId, filters.propertyId));
    }
    
    if (filters?.status) {
      conditions.push(eq(appointments.status, filters.status));
    }
    
    if (filters?.date) {
      const startOfDay = new Date(filters.date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(filters.date);
      endOfDay.setHours(23, 59, 59, 999);
      
      conditions.push(
        and(
          gte(appointments.scheduledDate, startOfDay),
          lte(appointments.scheduledDate, endOfDay)
        )
      );
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(asc(appointments.scheduledDate));
  }

  async getAppointment(id: string): Promise<Appointment | undefined> {
    const [appointment] = await db.select().from(appointments).where(eq(appointments.id, id));
    return appointment;
  }

  async createAppointment(appointment: InsertAppointment): Promise<Appointment> {
    const [newAppointment] = await db.insert(appointments).values(appointment).returning();
    return newAppointment;
  }

  async updateAppointment(id: string, appointment: Partial<InsertAppointment>): Promise<Appointment | undefined> {
    const [updatedAppointment] = await db
      .update(appointments)
      .set({ ...appointment, updatedAt: new Date() })
      .where(eq(appointments.id, id))
      .returning();
    return updatedAppointment;
  }

  async deleteAppointment(id: string): Promise<boolean> {
    const result = await db.delete(appointments).where(eq(appointments.id, id));
    return result.rowCount > 0;
  }

  // Inquiry operations
  async getInquiries(filters?: {
    agentId?: string;
    propertyId?: string;
    status?: string;
  }): Promise<Inquiry[]> {
    let query = db.select().from(inquiries);
    
    const conditions = [];
    
    if (filters?.agentId) {
      conditions.push(eq(inquiries.agentId, filters.agentId));
    }
    
    if (filters?.propertyId) {
      conditions.push(eq(inquiries.propertyId, filters.propertyId));
    }
    
    if (filters?.status) {
      conditions.push(eq(inquiries.status, filters.status));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(inquiries.createdAt));
  }

  async createInquiry(inquiry: InsertInquiry): Promise<Inquiry> {
    const [newInquiry] = await db.insert(inquiries).values(inquiry).returning();
    return newInquiry;
  }

  async updateInquiry(id: string, inquiry: Partial<InsertInquiry>): Promise<Inquiry | undefined> {
    const [updatedInquiry] = await db
      .update(inquiries)
      .set({ ...inquiry, updatedAt: new Date() })
      .where(eq(inquiries.id, id))
      .returning();
    return updatedInquiry;
  }
}

export const storage = new DatabaseStorage();
