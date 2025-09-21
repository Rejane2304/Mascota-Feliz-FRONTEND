import { toPetStatusEs } from "../utils/statusHelpers";
import { toGenderEs } from "../utils/genderHelpers";
import { Box, Image, Text, Badge, Button, VStack, HStack, useBreakpointValue } from "@chakra-ui/react";
import { useColorMode } from "@chakra-ui/react";
import { useState } from "react";
import AuthModal from "./AuthModal";
import { useAuth } from "../hooks/useAuth";
import { requestAdoption, desadoptarAdoption } from "../services/api";
import usePetUpdate from "../context/usePetUpdate";
import AdoptConfirmModal from "./AdoptConfirmModal";
import { useNavigate } from "react-router-dom";
import logoImg from "../assets/logo.png";

const PetCard = ({ pet, onAdopted }) => {
  const getPetStatusLabel = (status) => toPetStatusEs(status);
  const { colorMode } = useColorMode();
  const { user } = useAuth();
  const { triggerPetUpdate } = usePetUpdate();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [adoptionStatus, setAdoptionStatus] = useState(pet.adoptionStatus);
  const [adoptedBy, setAdoptedBy] = useState(pet.adoptedBy);
  const [adoptionId, setAdoptionId] = useState(pet.adoptionId || null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [showGlobalMsg, setShowGlobalMsg] = useState(false);
  const navigate = useNavigate();
  const imageHeight = useBreakpointValue({ base: "180px", md: "200px", lg: "220px" });
  const cardMaxW = useBreakpointValue({ base: "100%", sm: "340px", md: "360px", lg: "380px" });

  const handleAdoptClick = () => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    setConfirmModalOpen(true);
  }

  const handleConfirmAdopt = async () => {
    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const token = user?.token || localStorage.getItem("token");
      if (!token) {
        setErrorMsg("No se encontró el token de autenticación. Inicia sesión nuevamente.");
        setLoading(false);
        return;
      }
      if (!pet._id) {
        setErrorMsg("No se encontró el ID de la mascota. Intenta nuevamente.");
        setLoading(false);
        return;
      }
      const response = await requestAdoption({ petId: pet._id });
      if (response && response.status === 201 && response.data) {
        setAdoptionStatus("adoptando");
        setAdoptedBy(user._id);
        setAdoptionId(response.data._id);
        setSuccessMsg(response.data.message || "¡Solicitud enviada! Estado: pendiente. El administrador revisará tu solicitud.");
        setShowGlobalMsg(true);
        if (onAdopted) onAdopted();
        triggerPetUpdate(); 
      } else {
        setErrorMsg(response?.data?.message || response?.message || "No se pudo enviar la solicitud. Intenta nuevamente.");
      }
    } catch (err) {
      setErrorMsg(err?.response?.data?.message || "Error al enviar la solicitud. Intenta nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleCloseConfirmModal = () => {
    setConfirmModalOpen(false);
    if (showGlobalMsg) {
      setTimeout(() => {
        setShowGlobalMsg(false);
        navigate("/profile");
      }, 1800);
    }
  };

  const handleUnadopt = async () => {
    setLoading(true);
    try {
      if (!adoptionId) return;
      await desadoptarAdoption(adoptionId, user.token);
      setAdoptionStatus("disponible");
      setAdoptedBy(null);
      setAdoptionId(null);
      if (onAdopted) onAdopted();
      triggerPetUpdate(); 
    } catch {
    } finally {
      setLoading(false);
    }
  };

  const isAdoptedByUser = user && adoptedBy && (user._id === adoptedBy || user.id === adoptedBy);

  return (
    <Box
      borderWidth="1.5px"
      borderRadius="2xl"
      overflow="hidden"
      bg={colorMode === "light" ? "white" : "gray.900"}
      boxShadow={colorMode === "light" ? "lg" : "0 4px 24px rgba(0,0,0,0.45)"}
      borderColor={colorMode === "light" ? "gray.200" : "gray.700"}
      maxW={cardMaxW}
      w="100%"
      minH="420px"
      display="flex"
      flexDirection="column"
      justifyContent="flex-start"
      alignItems="stretch"
      transition="box-shadow 0.2s"
      _hover={{ boxShadow: colorMode === "light" ? "2xl" : "0 8px 32px rgba(0,0,0,0.65)", transform: "translateY(-2px) scale(1.01)" }}
      mb={8}
    >
      <Image
        src={pet.image?.url || logoImg}
        alt={pet.name}
        w="100%"
        h={imageHeight}
        objectFit="cover"
        borderTopRadius="2xl"
        bg="gray.100"
      />
      <VStack align="stretch" spacing={2} p={4} flex={1} justify="space-between">
        <Box>
          <HStack alignItems="center" mb={1}>
            <Text fontWeight="bold" fontSize={{ base: "lg", md: "xl" }} color={colorMode === "light" ? "teal.700" : "white"}>{pet.name}</Text>
            <Badge
              px={3}
              py={1}
              fontSize="0.9em"
              borderRadius="md"
              bg={
                adoptionStatus === "adoptado" || adoptionStatus === "adoptada" ? "#FB923C" : adoptionStatus === "disponible" ? "#D1F5DB" : adoptionStatus ==="pendiente" ? "#F87171" : adoptionStatus === "rechazada" ? "#F87171" : adoptionStatus === "en proceso" ? "#FACC15" : "gray.300"
              }
              color={adoptionStatus === "disponible" ? "#355C48" : "white"}
              fontWeight="bold"
              letterSpacing="wide"
              boxShadow={colorMode === "light" ? "md" : "0 2px 8px rgba(0,0,0,0.25)"}
            >
              {pet.adoptionStatusLabel ? pet.adoptionStatusLabel : getPetStatusLabel(adoptionStatus)}
            </Badge>
          </HStack>
          <Text color={colorMode === "light" ? "gray.700" : "gray.200"} fontSize={{ base: "md", md: "lg" }}>
            {pet.species === 'dog' ? 'Perro' : pet.species === 'cat' ? 'Gato' : pet.species} • {pet.age} años • {pet.gender ? toGenderEs(pet.gender.toLowerCase()) : ""}
          </Text>
          {pet.breed && <Text color={colorMode === "light" ? "gray.500" : "gray.400"} fontSize="sm">Raza: {pet.breed}</Text>}
        </Box>
        {showGlobalMsg && successMsg && (
          <Box position="fixed" top="20px" left="50%" transform="translateX(-50%)" zIndex={2000} p={3} bg="teal.500" color="white" borderRadius="md" fontWeight="bold" boxShadow="lg" role="alert" aria-label="feedback-exito">
            {successMsg}
          </Box>
        )}
        {errorMsg && (
          <Box mb={2} p={2} bg="red.100" borderRadius="md" textAlign="center" color="red.800" fontWeight="bold" role="alert" aria-label="feedback-error">
            {errorMsg}
          </Box>
        )}
        <HStack mt={2} spacing={2} align="stretch" w="100%">
          <Button
            colorScheme="teal"
            variant="outline"
            flex={2}
            minW={0}
            height="44px"
            fontSize={{ base: "sm", md: "md", lg: "md" }}
            px={6}
            borderRadius="md"
            onClick={() => window.location.href = `/pet/${pet._id}`}
            fontWeight="bold"
          >
            Ver detalle
          </Button>
          {(!user || user.role !== "admin") && (
            <Button
              colorScheme="teal"
              variant="solid"
              flex={1}
              minW={0}
              height="44px"
              fontSize={{ base: "sm", md: "md", lg: "md" }}
              px={4}
              borderRadius="md"
              isLoading={loading}
              onClick={handleAdoptClick}
              isDisabled={adoptionStatus === "adoptando" || adoptionStatus === "adoptado"}
              fontWeight="bold"
            >
              Adoptar
            </Button>
          )}
          {(isAdoptedByUser && (adoptionStatus === "adoptando" || adoptionStatus === "adoptado")) && (
            <Button
              colorScheme="orange"
              flex={2}
              minW={0}
              height="44px"
              fontSize={{ base: "md", md: "lg" }}
              isLoading={loading}
              onClick={handleUnadopt}
              fontWeight="bold"
            >
              Desadoptar
            </Button>
          )}
        </HStack>
        <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
        <AdoptConfirmModal
          isOpen={confirmModalOpen}
          onClose={handleCloseConfirmModal}
          pet={pet}
          onConfirm={handleConfirmAdopt}
          loading={loading}
          successMsg={successMsg}
          errorMsg={errorMsg}
        />
      </VStack>
    </Box>
  );
};

export default PetCard;
