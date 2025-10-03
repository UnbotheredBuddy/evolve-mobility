import { relations } from "drizzle-orm/relations";
import { users, leasePayments, vehicles, payments, rides } from "./schema";

export const leasePaymentsRelations = relations(leasePayments, ({one}) => ({
	user: one(users, {
		fields: [leasePayments.driverId],
		references: [users.id]
	}),
	vehicle: one(vehicles, {
		fields: [leasePayments.vehicleId],
		references: [vehicles.id]
	}),
}));

export const usersRelations = relations(users, ({many}) => ({
	leasePayments: many(leasePayments),
	vehicles: many(vehicles),
	payments: many(payments),
	rides_passengerId: many(rides, {
		relationName: "rides_passengerId_users_id"
	}),
	rides_driverId: many(rides, {
		relationName: "rides_driverId_users_id"
	}),
}));

export const vehiclesRelations = relations(vehicles, ({one, many}) => ({
	leasePayments: many(leasePayments),
	user: one(users, {
		fields: [vehicles.driverId],
		references: [users.id]
	}),
	rides: many(rides),
}));

export const paymentsRelations = relations(payments, ({one}) => ({
	user: one(users, {
		fields: [payments.userId],
		references: [users.id]
	}),
	ride: one(rides, {
		fields: [payments.rideId],
		references: [rides.id]
	}),
}));

export const ridesRelations = relations(rides, ({one, many}) => ({
	payments: many(payments),
	user_passengerId: one(users, {
		fields: [rides.passengerId],
		references: [users.id],
		relationName: "rides_passengerId_users_id"
	}),
	user_driverId: one(users, {
		fields: [rides.driverId],
		references: [users.id],
		relationName: "rides_driverId_users_id"
	}),
	vehicle: one(vehicles, {
		fields: [rides.vehicleId],
		references: [vehicles.id]
	}),
}));