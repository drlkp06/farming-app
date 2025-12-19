import { createContext, useContext, useState } from "react";

type FarmContextType = {
  farm: string;
  crop: string;
  setFarm: (f: string) => void;
  setCrop: (c: string) => void;
};

const FarmContext = createContext<FarmContextType | null>(null);

export function FarmProvider({ children }: { children: any }) {
  const [farm, setFarm] = useState("");
  const [crop, setCrop] = useState("");

  return (
    <FarmContext.Provider value={{ farm, crop, setFarm, setCrop }}>
      {children}
    </FarmContext.Provider>
  );
}

export function useFarm() {
  const context = useContext(FarmContext);
  if (!context) {
    throw new Error("useFarm must be used inside FarmProvider");
  }
  return context;
}
