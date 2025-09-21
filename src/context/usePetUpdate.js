import { useContext } from "react";
import PetUpdateContext from "./PetUpdateContext.js";

const usePetUpdate = () => useContext(PetUpdateContext);

export default usePetUpdate;
