import { pgTable, index, varchar, jsonb, timestamp, text, numeric, integer, boolean, unique, foreignKey, pgEnum } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

export const kycStatus = pgEnum("kyc_status", ['pending', 'approved', 'rejected'])
export const paymentStatus = pgEnum("payment_status", ['pending', 'completed', 'failed'])
export const rideStatus = pgEnum("ride_status", ['requested', 'accepted', 'ongoing', 'completed', 'cancelled'])
export const userRole = pgEnum("user_role", ['passenger', 'driver', 'admin'])
export const vehicleStatus = pgEnum("vehicle_status", ['active', 'inactive', 'maintenance'])


export const sessions = pgTable("sessions", {
	sid: varchar().primaryKey().notNull(),
	sess: jsonb().notNull(),
	expire: timestamp({ mode: 'string' }).notNull(),
}, (table) => [
	index("IDX_session_expire").using("btree", table.expire.asc().nullsLast().op("timestamp_ops")),
]);

export const swapStations = pgTable("swap_stations", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	name: varchar().notNull(),
	address: text().notNull(),
	latitude: numeric({ precision: 10, scale:  8 }).notNull(),
	longitude: numeric({ precision: 11, scale:  8 }).notNull(),
	totalSlots: integer("total_slots").notNull(),
	availableSlots: integer("available_slots").notNull(),
	rating: numeric({ precision: 3, scale:  2 }).default('0'),
	isActive: boolean("is_active").default(true),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
});

export const users = pgTable("users", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	email: varchar(),
	firstName: varchar("first_name"),
	lastName: varchar("last_name"),
	profileImageUrl: varchar("profile_image_url"),
	phone: varchar(),
	role: userRole().default('passenger').notNull(),
	kycStatus: kycStatus("kyc_status").default('pending'),
	upiId: varchar("upi_id"),
	aadhaar: varchar(),
	licenseNumber: varchar("license_number"),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	unique("users_email_unique").on(table.email),
]);

export const leasePayments = pgTable("lease_payments", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	driverId: varchar("driver_id").notNull(),
	vehicleId: varchar("vehicle_id").notNull(),
	monthlyAmount: numeric("monthly_amount", { precision: 10, scale:  2 }).notNull(),
	swapCost: numeric("swap_cost", { precision: 10, scale:  2 }).default('0'),
	insurance: numeric({ precision: 10, scale:  2 }).default('0'),
	maintenance: numeric({ precision: 10, scale:  2 }).default('0'),
	totalAmount: numeric("total_amount", { precision: 10, scale:  2 }).notNull(),
	dueDate: timestamp("due_date", { mode: 'string' }).notNull(),
	paidAt: timestamp("paid_at", { mode: 'string' }),
	status: paymentStatus().default('pending'),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.driverId],
			foreignColumns: [users.id],
			name: "lease_payments_driver_id_users_id_fk"
		}),
	foreignKey({
			columns: [table.vehicleId],
			foreignColumns: [vehicles.id],
			name: "lease_payments_vehicle_id_vehicles_id_fk"
		}),
]);

export const vehicles = pgTable("vehicles", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	driverId: varchar("driver_id"),
	registrationNumber: varchar("registration_number").notNull(),
	model: varchar().notNull(),
	leaseContractNumber: varchar("lease_contract_number"),
	batteryLevel: integer("battery_level").default(100),
	status: vehicleStatus().default('active'),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.driverId],
			foreignColumns: [users.id],
			name: "vehicles_driver_id_users_id_fk"
		}),
	unique("vehicles_registration_number_unique").on(table.registrationNumber),
]);

export const payments = pgTable("payments", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	userId: varchar("user_id").notNull(),
	rideId: varchar("ride_id"),
	amount: numeric({ precision: 10, scale:  2 }).notNull(),
	paymentType: varchar("payment_type").notNull(),
	paymentMethod: varchar("payment_method").notNull(),
	status: paymentStatus().default('pending'),
	transactionId: varchar("transaction_id"),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "payments_user_id_users_id_fk"
		}),
	foreignKey({
			columns: [table.rideId],
			foreignColumns: [rides.id],
			name: "payments_ride_id_rides_id_fk"
		}),
]);

export const rides = pgTable("rides", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	passengerId: varchar("passenger_id").notNull(),
	driverId: varchar("driver_id"),
	vehicleId: varchar("vehicle_id"),
	pickupLocation: text("pickup_location").notNull(),
	dropLocation: text("drop_location").notNull(),
	pickupLatitude: numeric("pickup_latitude", { precision: 10, scale:  8 }),
	pickupLongitude: numeric("pickup_longitude", { precision: 11, scale:  8 }),
	dropLatitude: numeric("drop_latitude", { precision: 10, scale:  8 }),
	dropLongitude: numeric("drop_longitude", { precision: 11, scale:  8 }),
	distance: numeric({ precision: 8, scale:  2 }),
	durationMinutes: integer("duration_minutes"),
	fare: numeric({ precision: 10, scale:  2 }),
	carbonSaved: numeric("carbon_saved", { precision: 8, scale:  2 }),
	status: rideStatus().default('requested'),
	rating: integer(),
	feedback: text(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.passengerId],
			foreignColumns: [users.id],
			name: "rides_passenger_id_users_id_fk"
		}),
	foreignKey({
			columns: [table.driverId],
			foreignColumns: [users.id],
			name: "rides_driver_id_users_id_fk"
		}),
	foreignKey({
			columns: [table.vehicleId],
			foreignColumns: [vehicles.id],
			name: "rides_vehicle_id_vehicles_id_fk"
		}),
]);
