import { Stack } from "expo-router";
import { useEffect } from "react";
import { FarmProvider } from "./context/FarmContext";
import { initDB, seedDefaultCrops, seedDefaultFarms } from "./db/database";


export default function RootLayout() {
  useEffect(() => {
    initDB();
    seedDefaultFarms();
    seedDefaultCrops();
  }, []);

  return (
    <FarmProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </FarmProvider>
  );
}


