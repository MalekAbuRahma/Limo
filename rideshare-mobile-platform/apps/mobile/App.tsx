import { StatusBar } from "expo-status-bar";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";

type Role = "passenger" | "driver";
type RideStatus = "pending" | "accepted" | "completed";

type Ride = {
  id: string;
  passengerName: string;
  pickup: string;
  destination: string;
  status: RideStatus;
  driverName?: string;
};

const API_BASE_URL = "http://localhost:4000";

export default function App() {
  const [role, setRole] = useState<Role>("passenger");
  const [passengerName, setPassengerName] = useState("");
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [driverName, setDriverName] = useState("");
  const [rides, setRides] = useState<Ride[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const pendingRides = useMemo(
    () => rides.filter((ride) => ride.status === "pending"),
    [rides]
  );

  async function fetchRides() {
    try {
      setIsLoading(true);
      setError("");
      const response = await fetch(`${API_BASE_URL}/rides`);
      const data = (await response.json()) as Ride[];
      setRides(data);
    } catch (err) {
      setError("Could not connect to API. Ensure backend is running.");
    } finally {
      setIsLoading(false);
    }
  }

  async function requestRide() {
    if (!passengerName || !pickup || !destination) {
      setError("Please fill all passenger ride fields.");
      return;
    }

    try {
      setIsLoading(true);
      setError("");
      await fetch(`${API_BASE_URL}/rides`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passengerName, pickup, destination })
      });
      setPickup("");
      setDestination("");
      await fetchRides();
    } catch (err) {
      setError("Failed to create ride request.");
    } finally {
      setIsLoading(false);
    }
  }

  async function acceptRide(rideId: string) {
    if (!driverName) {
      setError("Enter driver name before accepting a ride.");
      return;
    }

    try {
      setIsLoading(true);
      setError("");
      await fetch(`${API_BASE_URL}/rides/${rideId}/accept`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ driverName })
      });
      await fetchRides();
    } catch (err) {
      setError("Failed to accept ride.");
    } finally {
      setIsLoading(false);
    }
  }

  async function completeRide(rideId: string) {
    try {
      setIsLoading(true);
      setError("");
      await fetch(`${API_BASE_URL}/rides/${rideId}/complete`, {
        method: "PATCH"
      });
      await fetchRides();
    } catch (err) {
      setError("Failed to complete ride.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="auto" />
      <Text style={styles.title}>Rideshare Starter</Text>

      <View style={styles.roleRow}>
        <Pressable
          onPress={() => setRole("passenger")}
          style={[styles.roleButton, role === "passenger" && styles.roleActive]}
        >
          <Text style={styles.roleButtonText}>Passenger</Text>
        </Pressable>
        <Pressable
          onPress={() => setRole("driver")}
          style={[styles.roleButton, role === "driver" && styles.roleActive]}
        >
          <Text style={styles.roleButtonText}>Driver</Text>
        </Pressable>
      </View>

      <Pressable onPress={fetchRides} style={styles.refreshButton}>
        <Text style={styles.refreshButtonText}>Refresh rides</Text>
      </Pressable>

      {role === "passenger" ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Request ride</Text>
          <TextInput
            value={passengerName}
            onChangeText={setPassengerName}
            placeholder="Passenger name"
            style={styles.input}
          />
          <TextInput
            value={pickup}
            onChangeText={setPickup}
            placeholder="Pickup point"
            style={styles.input}
          />
          <TextInput
            value={destination}
            onChangeText={setDestination}
            placeholder="Destination"
            style={styles.input}
          />
          <Pressable onPress={requestRide} style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>Create ride</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Driver actions</Text>
          <TextInput
            value={driverName}
            onChangeText={setDriverName}
            placeholder="Driver name"
            style={styles.input}
          />
          <FlatList
            data={pendingRides}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.rideItem}>
                <Text style={styles.rideText}>
                  {item.pickup} → {item.destination}
                </Text>
                <Pressable
                  style={styles.secondaryButton}
                  onPress={() => acceptRide(item.id)}
                >
                  <Text style={styles.secondaryButtonText}>Accept</Text>
                </Pressable>
              </View>
            )}
            ListEmptyComponent={
              <Text style={styles.emptyText}>No pending rides.</Text>
            }
          />
        </View>
      )}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>All rides</Text>
        <FlatList
          data={rides}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.rideItem}>
              <View style={styles.rideMain}>
                <Text style={styles.rideText}>
                  {item.passengerName}: {item.pickup} → {item.destination}
                </Text>
                <Text style={styles.statusText}>
                  {item.status}
                  {item.driverName ? ` • ${item.driverName}` : ""}
                </Text>
              </View>
              {role === "driver" && item.status === "accepted" && (
                <Pressable
                  style={styles.secondaryButton}
                  onPress={() => completeRide(item.id)}
                >
                  <Text style={styles.secondaryButtonText}>Complete</Text>
                </Pressable>
              )}
            </View>
          )}
          ListEmptyComponent={<Text style={styles.emptyText}>No rides yet.</Text>}
        />
      </View>

      {isLoading ? <ActivityIndicator size="small" /> : null}
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f7f7fb",
    paddingHorizontal: 16,
    paddingTop: 16
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 12
  },
  roleRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10
  },
  roleButton: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: "#d7d7e5"
  },
  roleActive: {
    backgroundColor: "#6366f1"
  },
  roleButtonText: {
    color: "#0f172a",
    fontWeight: "600"
  },
  refreshButton: {
    backgroundColor: "#0ea5e9",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
    marginBottom: 12
  },
  refreshButtonText: {
    color: "white",
    fontWeight: "600"
  },
  card: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12
  },
  cardTitle: {
    fontWeight: "700",
    marginBottom: 10
  },
  input: {
    borderWidth: 1,
    borderColor: "#d0d5dd",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 8
  },
  primaryButton: {
    backgroundColor: "#4f46e5",
    borderRadius: 10,
    alignItems: "center",
    paddingVertical: 10
  },
  primaryButtonText: {
    color: "white",
    fontWeight: "700"
  },
  rideItem: {
    borderWidth: 1,
    borderColor: "#edf2f7",
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8
  },
  rideMain: {
    flex: 1
  },
  rideText: {
    fontSize: 14,
    color: "#0f172a"
  },
  statusText: {
    fontSize: 12,
    color: "#475569",
    marginTop: 2
  },
  secondaryButton: {
    backgroundColor: "#10b981",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8
  },
  secondaryButtonText: {
    color: "white",
    fontWeight: "700"
  },
  emptyText: {
    color: "#64748b",
    fontStyle: "italic"
  },
  errorText: {
    color: "#b91c1c",
    fontWeight: "600",
    marginBottom: 12
  }
});
