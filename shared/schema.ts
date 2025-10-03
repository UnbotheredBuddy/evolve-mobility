import { sql, relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  decimal,
  boolean,
  pgEnum,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (mandatory for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Enums
export const userRoleEnum = pgEnum("user_role", ["passenger", "driver", "admin"]);
export const kycStatusEnum = pgEnum("kyc_status", ["pending", "approved", "rejected"]);
export const rideStatusEnum = pgEnum("ride_status", ["requested", "accepted", "ongoing", "completed", "cancelled"]);
export const vehicleStatusEnum = pgEnum("vehicle_status", ["active", "inactive", "maintenance"]);
export const paymentStatusEnum = pgEnum("payment_status", ["pending", "completed", "failed"]);

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique().notNull(),
  password: varchar("password"),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  phone: varchar("phone"),
  role: userRoleEnum("role").notNull().default("passenger"),
  kycStatus: kycStatusEnum("kyc_status").default("pending"),
  upiId: varchar("upi_id"),
  aadhaar: varchar("aadhaar"),
  licenseNumber: varchar("license_number"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Vehicles table
export const vehicles = pgTable("vehicles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  driverId: varchar("driver_id").references(() => users.id),
  registrationNumber: varchar("registration_number").notNull().unique(),
  model: varchar("model").notNull(),
  leaseContractNumber: varchar("lease_contract_number"),
  batteryLevel: integer("battery_level").default(100),
  status: vehicleStatusEnum("status").default("active"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Battery swap stations
export const swapStations = pgTable("swap_stations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  address: text("address").notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 8 }).notNull(),
  longitude: decimal("longitude", { precision: 11, scale: 8 }).notNull(),
  totalSlots: integer("total_slots").notNull(),
  availableSlots: integer("available_slots").notNull(),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Rides table
export const rides = pgTable("rides", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  passengerId: varchar("passenger_id").references(() => users.id).notNull(),
  driverId: varchar("driver_id").references(() => users.id),
  vehicleId: varchar("vehicle_id").references(() => vehicles.id),
  pickupLocation: text("pickup_location").notNull(),
  dropLocation: text("drop_location").notNull(),
  pickupLatitude: decimal("pickup_latitude", { precision: 10, scale: 8 }),
  pickupLongitude: decimal("pickup_longitude", { precision: 11, scale: 8 }),
  dropLatitude: decimal("drop_latitude", { precision: 10, scale: 8 }),
  dropLongitude: decimal("drop_longitude", { precision: 11, scale: 8 }),
  distance: decimal("distance", { precision: 8, scale: 2 }),
  duration: integer("duration_minutes"),
  fare: decimal("fare", { precision: 10, scale: 2 }),
  carbonSaved: decimal("carbon_saved", { precision: 8, scale: 2 }),
  status: rideStatusEnum("status").default("requested"),
  rating: integer("rating"),
  feedback: text("feedback"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Payments table
export const payments = pgTable("payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  rideId: varchar("ride_id").references(() => rides.id),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  paymentType: varchar("payment_type").notNull(), // ride, lease, battery_swap
  paymentMethod: varchar("payment_method").notNull(), // upi, card, cash
  status: paymentStatusEnum("status").default("pending"),
  transactionId: varchar("transaction_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Lease payments table
export const leasePayments = pgTable("lease_payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  driverId: varchar("driver_id").references(() => users.id).notNull(),
  vehicleId: varchar("vehicle_id").references(() => vehicles.id).notNull(),
  monthlyAmount: decimal("monthly_amount", { precision: 10, scale: 2 }).notNull(),
  swapCost: decimal("swap_cost", { precision: 10, scale: 2 }).default("0"),
  insurance: decimal("insurance", { precision: 10, scale: 2 }).default("0"),
  maintenance: decimal("maintenance", { precision: 10, scale: 2 }).default("0"),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  dueDate: timestamp("due_date").notNull(),
  paidAt: timestamp("paid_at"),
  status: paymentStatusEnum("status").default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many, one }) => ({
  rides: many(rides, { relationName: "passenger_rides" }),
  drivenRides: many(rides, { relationName: "driver_rides" }),
  vehicle: one(vehicles, { fields: [users.id], references: [vehicles.driverId] }),
  payments: many(payments),
  leasePayments: many(leasePayments),
}));

export const vehiclesRelations = relations(vehicles, ({ one, many }) => ({
  driver: one(users, { fields: [vehicles.driverId], references: [users.id] }),
  rides: many(rides),
  leasePayments: many(leasePayments),
}));

export const ridesRelations = relations(rides, ({ one }) => ({
  passenger: one(users, { fields: [rides.passengerId], references: [users.id], relationName: "passenger_rides" }),
  driver: one(users, { fields: [rides.driverId], references: [users.id], relationName: "driver_rides" }),
  vehicle: one(vehicles, { fields: [rides.vehicleId], references: [vehicles.id] }),
  payment: one(payments, { fields: [rides.id], references: [payments.rideId] }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  user: one(users, { fields: [payments.userId], references: [users.id] }),
  ride: one(rides, { fields: [payments.rideId], references: [rides.id] }),
}));

export const leasePaymentsRelations = relations(leasePayments, ({ one }) => ({
  driver: one(users, { fields: [leasePayments.driverId], references: [users.id] }),
  vehicle: one(vehicles, { fields: [leasePayments.vehicleId], references: [vehicles.id] }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertVehicleSchema = createInsertSchema(vehicles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertRideSchema = createInsertSchema(rides).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSwapStationSchema = createInsertSchema(swapStations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPaymentSchema = createInsertSchema(payments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertLeasePaymentSchema = createInsertSchema(leasePayments).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type UpsertUser = typeof users.$inferInsert;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Vehicle = typeof vehicles.$inferSelect;
export type InsertVehicle = z.infer<typeof insertVehicleSchema>;

export type Ride = typeof rides.$inferSelect;
export type InsertRide = z.infer<typeof insertRideSchema>;

export type SwapStation = typeof swapStations.$inferSelect;
export type InsertSwapStation = z.infer<typeof insertSwapStationSchema>;

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;

export type LeasePayment = typeof leasePayments.$inferSelect;
export type InsertLeasePayment = z.infer<typeof insertLeasePaymentSchema>;
