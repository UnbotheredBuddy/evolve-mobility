import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertRideSchema, insertVehicleSchema, insertPaymentSchema, insertUserSchema } from "@shared/schema";
import { z } from "zod";
import { hashPassword, verifyPassword, generateToken, verifyToken, getTokenFromHeader, type AuthUser } from "./auth";

export async function registerRoutes(app: Express): Promise<Server> {
  // JWT Auth middleware
  const isAuthenticated = (req: Request & { user?: AuthUser }, res: any, next: any) => {
    const token = getTokenFromHeader(req.headers.authorization);
    if (!token) {
      return res.status(401).json({ message: "No token provided" });
    }
    const user = verifyToken(token);
    if (!user) {
      return res.status(401).json({ message: "Invalid token" });
    }
    req.user = user;
    next();
  };

  // Auth routes
  app.post('/api/auth/register', async (req, res) => {
    try {
      const { email, password, firstName, lastName, role } = req.body;
      const hashedPassword = await hashPassword(password);
      const userData = insertUserSchema.parse({
        email,
        password: hashedPassword,
        firstName,
        lastName,
        role: role || "passenger",
      });
      const user = await storage.createUser(userData);
      const token = generateToken({ id: user.id, email: user.email, role: user.role });
      res.json({ user, token });
    } catch (error) {
      console.error("Error registering user:", error);
      res.status(500).json({ message: "Failed to register user" });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await storage.getUserByEmail(email);
      if (!user || !user.password || !(await verifyPassword(password, user.password))) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      const token = generateToken({ id: user.id, email: user.email, role: user.role });
      res.json({ user, token });
    } catch (error) {
      console.error("Error logging in:", error);
      res.status(500).json({ message: "Failed to login" });
    }
  });

  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // KYC routes
  app.post('/api/kyc/update', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const user = await storage.updateUserKYC(userId, req.body);
      res.json(user);
    } catch (error) {
      console.error("Error updating KYC:", error);
      res.status(500).json({ message: "Failed to update KYC" });
    }
  });

  // Ride routes
  app.post('/api/rides', isAuthenticated, async (req: any, res) => {
    try {
      const rideData = insertRideSchema.parse(req.body);
      rideData.passengerId = req.user.id;
      
      // Calculate fare based on distance (simplified)
      const distance = parseFloat(rideData.distance || "0");
      const baseFare = 50;
      const perKmRate = 12;
      const fare = baseFare + (distance * perKmRate);
      
      rideData.fare = fare.toString();
      rideData.carbonSaved = (distance * 0.5).toString(); // 0.5kg CO2 per km saved
      
      const ride = await storage.createRide(rideData);
      
      // Notify connected drivers via WebSocket
      wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(JSON.stringify({
            type: 'new_ride_request',
            data: ride
          }));
        }
      });
      
      res.json(ride);
    } catch (error) {
      console.error("Error creating ride:", error);
      res.status(500).json({ message: "Failed to create ride" });
    }
  });

  app.get('/api/rides/passenger', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const rides = await storage.getRidesByPassenger(userId);
      res.json(rides);
    } catch (error) {
      console.error("Error fetching passenger rides:", error);
      res.status(500).json({ message: "Failed to fetch rides" });
    }
  });

  app.get('/api/rides/driver', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const rides = await storage.getRidesByDriver(userId);
      res.json(rides);
    } catch (error) {
      console.error("Error fetching driver rides:", error);
      res.status(500).json({ message: "Failed to fetch rides" });
    }
  });

  app.get('/api/rides/pending', isAuthenticated, async (req: any, res) => {
    try {
      const rides = await storage.getPendingRides();
      res.json(rides);
    } catch (error) {
      console.error("Error fetching pending rides:", error);
      res.status(500).json({ message: "Failed to fetch pending rides" });
    }
  });

  app.patch('/api/rides/:id/accept', isAuthenticated, async (req: any, res) => {
    try {
      const rideId = req.params.id;
      const driverId = req.user.id;
      const ride = await storage.updateRideStatus(rideId, "accepted", driverId);
      
      // Notify passenger via WebSocket
      wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(JSON.stringify({
            type: 'ride_accepted',
            data: ride
          }));
        }
      });
      
      res.json(ride);
    } catch (error) {
      console.error("Error accepting ride:", error);
      res.status(500).json({ message: "Failed to accept ride" });
    }
  });

  app.patch('/api/rides/:id/complete', isAuthenticated, async (req: any, res) => {
    try {
      const rideId = req.params.id;
      const { rating, feedback } = req.body;
      const ride = await storage.completeRide(rideId, rating, feedback);
      res.json(ride);
    } catch (error) {
      console.error("Error completing ride:", error);
      res.status(500).json({ message: "Failed to complete ride" });
    }
  });

  // Vehicle routes
  app.post('/api/vehicles', isAuthenticated, async (req: any, res) => {
    try {
      const vehicleData = insertVehicleSchema.parse(req.body);
      vehicleData.driverId = req.user.id;
      const vehicle = await storage.createVehicle(vehicleData);
      res.json(vehicle);
    } catch (error) {
      console.error("Error creating vehicle:", error);
      res.status(500).json({ message: "Failed to create vehicle" });
    }
  });

  app.get('/api/vehicles/mine', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const vehicle = await storage.getVehicleByDriver(userId);
      res.json(vehicle);
    } catch (error) {
      console.error("Error fetching vehicle:", error);
      res.status(500).json({ message: "Failed to fetch vehicle" });
    }
  });

  // Swap station routes
  app.get('/api/swap-stations', async (req, res) => {
    try {
      const stations = await storage.getSwapStations();
      res.json(stations);
    } catch (error) {
      console.error("Error fetching swap stations:", error);
      res.status(500).json({ message: "Failed to fetch swap stations" });
    }
  });

  // Payment routes
  app.post('/api/payments', isAuthenticated, async (req: any, res) => {
    try {
      const paymentData = insertPaymentSchema.parse(req.body);
      paymentData.userId = req.user.id;
      const payment = await storage.createPayment(paymentData);
      res.json(payment);
    } catch (error) {
      console.error("Error creating payment:", error);
      res.status(500).json({ message: "Failed to create payment" });
    }
  });

  app.get('/api/payments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const payments = await storage.getPaymentsByUser(userId);
      res.json(payments);
    } catch (error) {
      console.error("Error fetching payments:", error);
      res.status(500).json({ message: "Failed to fetch payments" });
    }
  });

  // Lease payment routes
  app.get('/api/lease-payments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const leasePayments = await storage.getLeasePaymentsByDriver(userId);
      res.json(leasePayments);
    } catch (error) {
      console.error("Error fetching lease payments:", error);
      res.status(500).json({ message: "Failed to fetch lease payments" });
    }
  });

  // Admin routes (protected)
  app.get('/api/admin/stats', isAuthenticated, async (req: any, res) => {
    try {
      // Basic admin stats - in production, add proper admin role check
      const stats = {
        activeDrivers: 1248,
        dailyTrips: 8542,
        revenue: "12.4L",
        carbonSaved: "24.8T"
      };
      res.json(stats);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch admin stats" });
    }
  });

  const httpServer = createServer(app);

  // WebSocket setup
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws) => {
    console.log('WebSocket client connected');
    
    ws.on('message', (data) => {
      try {
        const message = JSON.parse(data.toString());
        console.log('Received WebSocket message:', message);
        
        // Handle different message types
        switch (message.type) {
          case 'location_update':
            // Broadcast location updates to relevant clients
            wss.clients.forEach((client) => {
              if (client !== ws && client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify({
                  type: 'location_update',
                  data: message.data
                }));
              }
            });
            break;
          
          case 'ride_status_update':
            // Broadcast ride status updates
            wss.clients.forEach((client) => {
              if (client !== ws && client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify({
                  type: 'ride_status_update',
                  data: message.data
                }));
              }
            });
            break;
        }
      } catch (error) {
        console.error('WebSocket message parse error:', error);
      }
    });

    ws.on('close', () => {
      console.log('WebSocket client disconnected');
    });
  });

  return httpServer;
}
