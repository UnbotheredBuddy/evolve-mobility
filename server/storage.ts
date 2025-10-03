import {
  users,
  vehicles,
  rides,
  swapStations,
  payments,
  leasePayments,
  type User,
  type UpsertUser,
  type InsertUser,
  type Vehicle,
  type InsertVehicle,
  type Ride,
  type InsertRide,
  type SwapStation,
  type InsertSwapStation,
  type Payment,
  type InsertPayment,
  type LeasePayment,
  type InsertLeasePayment,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, asc } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // KYC operations
  updateUserKYC(id: string, data: Partial<InsertUser>): Promise<User | undefined>;
  
  // Vehicle operations
  createVehicle(vehicle: InsertVehicle): Promise<Vehicle>;
  getVehicleByDriver(driverId: string): Promise<Vehicle | undefined>;
  updateVehicleBattery(vehicleId: string, batteryLevel: number): Promise<Vehicle | undefined>;
  
  // Ride operations
  createRide(ride: InsertRide): Promise<Ride>;
  getRidesByPassenger(passengerId: string): Promise<Ride[]>;
  getRidesByDriver(driverId: string): Promise<Ride[]>;
  getPendingRides(): Promise<Ride[]>;
  updateRideStatus(rideId: string, status: string, driverId?: string): Promise<Ride | undefined>;
  completeRide(rideId: string, rating?: number, feedback?: string): Promise<Ride | undefined>;
  
  // Swap station operations
  getSwapStations(): Promise<SwapStation[]>;
  getSwapStation(id: string): Promise<SwapStation | undefined>;
  updateSwapStationSlots(id: string, availableSlots: number): Promise<SwapStation | undefined>;
  
  // Payment operations
  createPayment(payment: InsertPayment): Promise<Payment>;
  getPaymentsByUser(userId: string): Promise<Payment[]>;
  updatePaymentStatus(paymentId: string, status: string, transactionId?: string): Promise<Payment | undefined>;
  
  // Lease payment operations
  createLeasePayment(leasePayment: InsertLeasePayment): Promise<LeasePayment>;
  getLeasePaymentsByDriver(driverId: string): Promise<LeasePayment[]>;
  updateLeasePaymentStatus(paymentId: string, status: string): Promise<LeasePayment | undefined>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(userData: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .returning();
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

  // KYC operations
  async updateUserKYC(id: string, data: Partial<InsertUser>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Vehicle operations
  async createVehicle(vehicle: InsertVehicle): Promise<Vehicle> {
    const [newVehicle] = await db
      .insert(vehicles)
      .values(vehicle)
      .returning();
    return newVehicle;
  }

  async getVehicleByDriver(driverId: string): Promise<Vehicle | undefined> {
    const [vehicle] = await db
      .select()
      .from(vehicles)
      .where(eq(vehicles.driverId, driverId));
    return vehicle;
  }

  async updateVehicleBattery(vehicleId: string, batteryLevel: number): Promise<Vehicle | undefined> {
    const [vehicle] = await db
      .update(vehicles)
      .set({ batteryLevel, updatedAt: new Date() })
      .where(eq(vehicles.id, vehicleId))
      .returning();
    return vehicle;
  }

  // Ride operations
  async createRide(ride: InsertRide): Promise<Ride> {
    const [newRide] = await db
      .insert(rides)
      .values(ride)
      .returning();
    return newRide;
  }

  async getRidesByPassenger(passengerId: string): Promise<Ride[]> {
    return await db
      .select()
      .from(rides)
      .where(eq(rides.passengerId, passengerId))
      .orderBy(desc(rides.createdAt));
  }

  async getRidesByDriver(driverId: string): Promise<Ride[]> {
    return await db
      .select()
      .from(rides)
      .where(eq(rides.driverId, driverId))
      .orderBy(desc(rides.createdAt));
  }

  async getPendingRides(): Promise<Ride[]> {
    return await db
      .select()
      .from(rides)
      .where(eq(rides.status, "requested"))
      .orderBy(asc(rides.createdAt));
  }

  async updateRideStatus(rideId: string, status: string, driverId?: string): Promise<Ride | undefined> {
    const updateData: any = { status, updatedAt: new Date() };
    if (driverId) {
      updateData.driverId = driverId;
    }
    
    const [ride] = await db
      .update(rides)
      .set(updateData)
      .where(eq(rides.id, rideId))
      .returning();
    return ride;
  }

  async completeRide(rideId: string, rating?: number, feedback?: string): Promise<Ride | undefined> {
    const updateData: any = { 
      status: "completed", 
      updatedAt: new Date() 
    };
    if (rating) updateData.rating = rating;
    if (feedback) updateData.feedback = feedback;

    const [ride] = await db
      .update(rides)
      .set(updateData)
      .where(eq(rides.id, rideId))
      .returning();
    return ride;
  }

  // Swap station operations
  async getSwapStations(): Promise<SwapStation[]> {
    return await db
      .select()
      .from(swapStations)
      .where(eq(swapStations.isActive, true))
      .orderBy(asc(swapStations.name));
  }

  async getSwapStation(id: string): Promise<SwapStation | undefined> {
    const [station] = await db
      .select()
      .from(swapStations)
      .where(eq(swapStations.id, id));
    return station;
  }

  async updateSwapStationSlots(id: string, availableSlots: number): Promise<SwapStation | undefined> {
    const [station] = await db
      .update(swapStations)
      .set({ availableSlots, updatedAt: new Date() })
      .where(eq(swapStations.id, id))
      .returning();
    return station;
  }

  // Payment operations
  async createPayment(payment: InsertPayment): Promise<Payment> {
    const [newPayment] = await db
      .insert(payments)
      .values(payment)
      .returning();
    return newPayment;
  }

  async getPaymentsByUser(userId: string): Promise<Payment[]> {
    return await db
      .select()
      .from(payments)
      .where(eq(payments.userId, userId))
      .orderBy(desc(payments.createdAt));
  }

  async updatePaymentStatus(paymentId: string, status: string, transactionId?: string): Promise<Payment | undefined> {
    const updateData: any = { status, updatedAt: new Date() };
    if (transactionId) updateData.transactionId = transactionId;

    const [payment] = await db
      .update(payments)
      .set(updateData)
      .where(eq(payments.id, paymentId))
      .returning();
    return payment;
  }

  // Lease payment operations
  async createLeasePayment(leasePayment: InsertLeasePayment): Promise<LeasePayment> {
    const [newLeasePayment] = await db
      .insert(leasePayments)
      .values(leasePayment)
      .returning();
    return newLeasePayment;
  }

  async getLeasePaymentsByDriver(driverId: string): Promise<LeasePayment[]> {
    return await db
      .select()
      .from(leasePayments)
      .where(eq(leasePayments.driverId, driverId))
      .orderBy(desc(leasePayments.createdAt));
  }

  async updateLeasePaymentStatus(paymentId: string, status: string): Promise<LeasePayment | undefined> {
    const updateData: any = { status };
    if (status === "completed") {
      updateData.paidAt = new Date();
    }

    const [leasePayment] = await db
      .update(leasePayments)
      .set(updateData)
      .where(eq(leasePayments.id, paymentId))
      .returning();
    return leasePayment;
  }
}

export const storage = new DatabaseStorage();
