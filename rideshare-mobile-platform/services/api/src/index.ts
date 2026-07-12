import cors from "cors";
import express from "express";
import { nanoid } from "nanoid";

type RideStatus = "pending" | "accepted" | "completed";

type Ride = {
  id: string;
  passengerName: string;
  pickup: string;
  destination: string;
  status: RideStatus;
  driverName?: string;
  createdAt: string;
};

const app = express();
const port = Number(process.env.PORT || 4000);

app.use(cors());
app.use(express.json());

const rides: Ride[] = [];

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/rides", (_req, res) => {
  res.json(rides);
});

app.post("/rides", (req, res) => {
  const { passengerName, pickup, destination } = req.body as {
    passengerName?: string;
    pickup?: string;
    destination?: string;
  };

  if (!passengerName || !pickup || !destination) {
    res.status(400).json({
      error: "passengerName, pickup, and destination are required"
    });
    return;
  }

  const newRide: Ride = {
    id: nanoid(),
    passengerName,
    pickup,
    destination,
    status: "pending",
    createdAt: new Date().toISOString()
  };

  rides.unshift(newRide);
  res.status(201).json(newRide);
});

app.patch("/rides/:id/accept", (req, res) => {
  const { id } = req.params;
  const { driverName } = req.body as { driverName?: string };

  if (!driverName) {
    res.status(400).json({ error: "driverName is required" });
    return;
  }

  const ride = rides.find((item) => item.id === id);
  if (!ride) {
    res.status(404).json({ error: "Ride not found" });
    return;
  }

  if (ride.status !== "pending") {
    res.status(409).json({ error: "Only pending rides can be accepted" });
    return;
  }

  ride.status = "accepted";
  ride.driverName = driverName;
  res.json(ride);
});

app.patch("/rides/:id/complete", (req, res) => {
  const { id } = req.params;
  const ride = rides.find((item) => item.id === id);

  if (!ride) {
    res.status(404).json({ error: "Ride not found" });
    return;
  }

  if (ride.status !== "accepted") {
    res.status(409).json({ error: "Only accepted rides can be completed" });
    return;
  }

  ride.status = "completed";
  res.json(ride);
});

app.listen(port, () => {
  console.log(`Rideshare API listening on http://localhost:${port}`);
});
