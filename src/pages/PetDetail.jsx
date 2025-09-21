import { toPetStatusEs } from "../utils/statusHelpers";
import { Box, Image, Heading, Text, Badge, Button, Flex, useToast } from "@chakra-ui/react";
import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { fetchPetDetail } from "../services/api";
import { useAuth } from "../hooks/useAuth";


const PetDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();
  const [pet, setPet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [adoptionStatus, setAdoptionStatus] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [userHasAdoption, setUserHasAdoption] = useState(false);
  const [userIsAdmin, setUserIsAdmin] = useState(false);
  const [userIsOwner, setUserIsOwner] = useState(false);

  useEffect(() => {
    fetchPetDetail(id)
      .then(res => {
        setPet(res.data);
        setAdoptionStatus(res.data.adoptionStatus);
        if (user && res.data.owner && String(res.data.owner._id || res.data.owner) === String(user._id)) {
          setUserIsOwner(true);
        } else {
          setUserIsOwner(false);
        }
      })
      .catch(() => setError("No se pudo cargar la mascota"))
      .finally(() => setLoading(false));

    const checkUserAdoption = async () => {
      if (!user) return;
      setUserIsAdmin(user.role === "admin");
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("http://localhost:3000/api/adoptions/mine", {
          headers: { "Authorization": `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) {
          const exists = data.some(a => String(a.pet._id || a.pet) === String(id));
          setUserHasAdoption(exists);
        }
      } catch (err) {
        console.warn('Error al verificar adopción del usuario:', err.message);
        setUserHasAdoption(false); 
      }
    };
    checkUserAdoption();
  }, [id, user]);

  const handleAdopt = async () => {
    setActionLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:3000/api/adoptions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ petId: pet._id })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setAdoptionStatus("adoptando");
      toast({ title: data.message || "Solicitud enviada", status: "success", duration: 4000, isClosable: true });
    } catch (err) {
      toast({ title: err.message || "Error al solicitar adopción", status: "error", duration: 4000, isClosable: true });
    } finally {
      setActionLoading(false);
    }
  };

  const handleUnadopt = async () => {
    setActionLoading(true);
    try {
      const token = localStorage.getItem("token");
      const resMine = await fetch("http://localhost:3000/api/adoptions/mine", {
        method: "GET",
        headers: { "Authorization": `Bearer ${token}` }
      });
      const mine = await resMine.json();
      if (!resMine.ok) throw new Error(mine.message || "No se pudo obtener la solicitud");
      const adoption = mine.find(a => a.pet._id === pet._id);
      if (!adoption) throw new Error("No tienes una solicitud de adopción para esta mascota");
      const res = await fetch(`http://localhost:3000/api/adoptions/${adoption._id}/desadoptar`, {
        method: "PUT",
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setAdoptionStatus("disponible");
      toast({ title: data.message || "Mascota desadoptada", status: "info", duration: 4000, isClosable: true });
    } catch (err) {
      toast({ title: err.message || "Error al desadoptar", status: "error", duration: 4000, isClosable: true });
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <Text>Cargando...</Text>;
  if (error) return <Text color="red.500">{error}</Text>;
  if (!pet) return null;

  return (
    <Flex direction={["column", null, "row"]} align="stretch" justify="center" minH="60vh" p={8} gap={8} w="100%">
      <Box flex={1} display="flex" alignItems="center" justifyContent="center">
  <Image src={pet.image?.url || "https://via.placeholder.com/300x300?text=Mascota"} alt={pet.name} boxSize={["300px", null, "400px"]} objectFit="cover" borderRadius="lg" w="100%" maxW="400px" />
      </Box>
      <Box flex={2} p={6} borderWidth={1} borderRadius="lg" boxShadow="md" bg="white" display="flex" flexDirection="column" justifyContent="center" minW={0}>
        <Heading mb={2}>{pet.name}</Heading>
        <Badge
          bg={adoptionStatus === "adoptado" || adoptionStatus === "adoptada" ? "#FB923C" : adoptionStatus === "adoptando" || adoptionStatus === "en proceso" ? "#FACC15" : adoptionStatus === "disponible" ? "#D1F5DB" : "gray.300"}
          color={adoptionStatus === "disponible" ? "#355C48" : "white"}
          mb={2}
          fontSize="md"
        >
          {adoptionStatus === "adoptando" ? "En proceso" : toPetStatusEs(adoptionStatus)}
        </Badge>
  <Text color="gray.600" mb={2} fontSize="lg">{pet.species === 'dog' ? 'Perro' : pet.species === 'cat' ? 'Gato' : pet.species === 'Perro' ? 'Perro' : pet.species === 'Gato' ? 'Gato' : pet.species} • {pet.age} años</Text>
        <Text mb={4} fontSize="md" color="gray.700">
          {pet.description}
        </Text>
        <Flex gap={2} mt={2}>
          <Button onClick={() => navigate(-1)} colorScheme="teal" variant="outline" alignSelf="flex-start">Volver</Button>
          {(adoptionStatus === "disponible" || adoptionStatus === "available") && user && !userIsAdmin && !userIsOwner && !userHasAdoption && (
            <Button colorScheme="red" bg="red.500" color="white" _hover={{ bg: "yellow.400", color: "black" }} isLoading={actionLoading} onClick={handleAdopt}>
              Solicitar adopción
            </Button>
          )}
          {(adoptionStatus === "disponible" || adoptionStatus === "available") && user && userIsOwner && (
            <Text color="gray.500" fontSize="md" fontWeight="bold">Eres el dueño de esta mascota.</Text>
          )}
          {(adoptionStatus === "disponible" || adoptionStatus === "available") && user && userHasAdoption && (
            <Text color="orange.500" fontSize="md" fontWeight="bold">Ya has solicitado adoptar esta mascota. Espera la respuesta del administrador.</Text>
          )}
          {adoptionStatus === "adoptado" && user && userHasAdoption && (userIsOwner || userIsAdmin) && (
            <Button colorScheme="orange" isLoading={actionLoading} onClick={handleUnadopt}>Desadoptar</Button>
          )}
          {adoptionStatus === "adoptada" && (
            <Text color="red.500" fontSize="md" fontWeight="bold">Esta mascota ya fue adoptada.</Text>
          )}
        </Flex>
      </Box>
    </Flex>
  );
};

export default PetDetail;
