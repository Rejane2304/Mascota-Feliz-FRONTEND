import { useState, useCallback } from "react";
import PetUpdateContext from "./PetUpdateContext.js";

export const PetUpdateProvider = ({ children }) => {
  const [petUpdateFlag, setPetUpdateFlag] = useState(false);
  const [petStatusUpdater, setPetStatusUpdater] = useState(null);

  const triggerPetUpdate = useCallback(() => {
    setPetUpdateFlag(flag => !flag);
  }, []);

  return (
    <PetUpdateContext.Provider value={{ petUpdateFlag, triggerPetUpdate, petStatusUpdater, setPetStatusUpdater }}>
      {children}
    </PetUpdateContext.Provider>
  );
};
