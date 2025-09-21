import { toPetStatusEs } from "../utils/statusHelpers.js";

import { useEffect, useState, useCallback } from "react";
import usePetUpdate from "../context/usePetUpdate.js";
import { Box, Heading, Button, Table, Thead, Tbody, Tr, Th, Td, Spinner, useToast, Modal, ModalOverlay, ModalContent, ModalHeader, ModalBody, ModalFooter, ModalCloseButton, useDisclosure, Alert, AlertIcon, Text, Flex, IconButton } from "@chakra-ui/react";
import { ArrowUpIcon } from "@chakra-ui/icons";
import { fetchPets, deletePet } from "../services/api.js";
import PetForm from "../components/PetForm.jsx";
import { useAuth } from "../hooks/useAuth.js";
import ReactSelect from "react-select";

const AdminPets = () => {
  const speciesOptions = [
    { value: "", label: "Todos" },
    { value: "dog", label: "Perro" },
    { value: "cat", label: "Gato" },
  ];
  const [species, setSpecies] = useState("");
  const [searchName, setSearchName] = useState("");
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPet, setSelectedPet] = useState(null);
  const [modalType, setModalType] = useState(null); 
  const [formLoading, setFormLoading] = useState(false);
  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const {
    isOpen: isDeleteOpen,
    onOpen: onDeleteOpen,
    onClose: onDeleteClose
  } = useDisclosure();
  const [petToDelete, setPetToDelete] = useState(null);

  const { user } = useAuth();
  const { petUpdateFlag, triggerPetUpdate } = usePetUpdate();

  const fetchPetsList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchPets({ species });
      setPets(res.data);
    } catch {
      toast({ title: "Error al cargar mascotas", status: "error" });
    } finally {
      setLoading(false);
    }
  }, [species, toast]);

  useEffect(() => {
    fetchPetsList();
  }, [petUpdateFlag, fetchPetsList]);

  const handleCreate = () => {
  setSelectedPet(null);
  setModalType("create");
  onOpen();
  };

  const handleEdit = (pet) => {
    setSelectedPet(pet);
    setModalType("edit");
    onOpen();
  };

  const handleDeleteClick = (petId) => {
    setPetToDelete(petId);
    onDeleteOpen();
  };

  const handleDeleteConfirm = async () => {
    if (!petToDelete) return;
    try {
      const token = localStorage.getItem("token");
      await deletePet(petToDelete, token);
      toast({ title: "Mascota eliminada", status: "info" });
      triggerPetUpdate(); 
    } catch {
      toast({ title: "Error al eliminar", status: "error" });
    } finally {
      setPetToDelete(null);
      onDeleteClose();
    }
  };

  const handleFormSubmit = async (formData) => {
    setFormLoading(true);
    try {
      const token = localStorage.getItem("token");
      let url = "/api/pets";
      let method = "POST";
      if (modalType === "edit" && selectedPet) {
        url = `/api/pets/${selectedPet._id}`;
        method = "PUT";
      }
      const res = await fetch(`http://localhost:3000${url}`, {
        method,
        headers: { Authorization: `Bearer ${token}` }, 
        body: formData
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      toast({ title: method === "POST" ? "Mascota creada" : "Mascota actualizada", status: "success" });
      triggerPetUpdate(); 
      onClose();
    } catch (err) {
      toast({ title: err.message || "Error al guardar", status: "error" });
    } finally {
      setFormLoading(false);
    }
  };

  if (!user || user.role !== "admin") {
    return <Alert status="error" mt={10}><AlertIcon />Acceso solo para administradores.</Alert>;
  }

  const filteredPets = pets
    .filter(pet => {
      const matchName = searchName.trim() === ""
        ? true
        : pet.name.toLowerCase().includes(searchName.trim().toLowerCase());
      return matchName;
    })
    .sort((a, b) => a.name.localeCompare(b.name));
  
  const getPetStatusLabel = (status) => toPetStatusEs(status);
  const petCount = filteredPets.length;

  return (
    <Box w="100vw" minH="100vh" mt={0} px={{ base: 1, sm: 2, md: 4, lg: 8 }} py={0} bg="white" display="flex" flexDirection="column" alignItems="center" position="relative">
      <Box w="100%" maxW="1200px" pb={0}>
        <Heading mb={{ base: 2, md: 3 }} fontWeight="bold" fontSize={{ base: "xl", sm: "2xl", md: "3xl" }} textAlign="center" px={{ base: 2, sm: 4, md: 8 }}>
          Gestión de Mascotas
          <Box as="span" fontWeight="normal" fontSize="sm" ml={2} color="gray.600">
            {petCount > 0 && `Mascotas: ${petCount}`}
          </Box>
        </Heading>
        <Flex mb={6} gap={4} flexWrap="wrap" px={{ base: 2, sm: 4, md: 8 }} align="center" justify="center" pt={{ base: 2, sm: 4 }}>
          <Button colorScheme="teal" size={{ base: "xs", sm: "sm" }} onClick={handleCreate} borderRadius="md" aria-label="registrar-nueva-mascota" minW={{ base: "140px", sm: "180px" }} fontSize={{ base: "sm", sm: "sm" }} h="32px">
            Registrar
          </Button>
          <Box minW="140px" maxW="180px" h="32px">
            <ReactSelect
              options={speciesOptions}
              isClearable={false}
              placeholder="Filtrar especie"
              value={speciesOptions.find(opt => opt.value === species) || speciesOptions[0]}
              onChange={opt => setSpecies(opt.value)}
              styles={{
                control: (base, state) => ({
                  ...base,
                  background: "#fff",
                  borderColor: state.isFocused ? "#319795" : "#319795",
                  boxShadow: state.isFocused ? "0 0 0 1px #319795" : undefined,
                  color: "#234E52",
                  minHeight: 32,
                  fontSize: 15,
                  padding: "0 8px"
                }),
                menu: (base) => ({
                  ...base,
                  background: "#fff",
                  color: "#234E52",
                  zIndex: 10,
                  fontSize: 15,
                }),
                option: (base, state) => ({
                  ...base,
                  background: state.isSelected
                    ? "#319795"
                    : state.isFocused
                    ? "#81E6D9"
                    : "#fff",
                  color: state.isSelected
                    ? "#fff"
                    : state.isFocused
                    ? "#234E52"
                    : "#234E52",
                  cursor: "pointer",
                  fontSize: 15,
                  padding: "6px 12px"
                }),
                singleValue: (base) => ({
                  ...base,
                  color: "#234E52",
                  fontSize: 15,
                }),
                placeholder: (base) => ({
                  ...base,
                  color: "#A0AEC0",
                  fontSize: 15,
                }),
              }}
            />
          </Box>
          <Box minW="140px" maxW="180px" h="32px">
            <input
              type="text"
              value={searchName}
              onChange={e => setSearchName(e.target.value)}
              placeholder="Buscar nombre"
              style={{
                width: "100%",
                padding: "6px 8px",
                borderRadius: "8px",
                border: "1.2px solid #319795",
                fontSize: "15px",
                background: "#fff",
                color: "#234E52",
                height: "32px"
              }}
            />
          </Box>
        </Flex>
        {loading ? (
          <Box display="flex" justifyContent="center" alignItems="center" minH="180px">
            <Spinner size="lg" />
          </Box>
        ) : filteredPets.length === 0 ? (
          <Box mt={6} color="gray.600" fontWeight="bold" fontSize="lg" textAlign="center">
            {searchName && species ? "No hay mascotas con ese nombre y especie actualmente."
              : searchName ? "No hay mascotas con ese nombre actualmente."
              : species ? "No hay mascotas de esa especie actualmente."
              : "No hay mascotas actualmente."}
          </Box>
        ) : (
          <Box overflowX="auto" px={{ base: 0, sm: 2, md: 4 }} mb={0}>
            <Table variant="simple" size={{ base: "xs", sm: "sm", md: "md" }} minW={{ base: "400px", sm: "100%", md: "320px", lg: "400px" }} fontSize={{ base: "xs", sm: "sm", md: "md" }} mb={0}>
              <Thead bg="gray.50">
                <Tr>
                  <Th fontWeight="bold" minW={{ base: "60px", sm: "80px" }} maxW="80px" w="1%" fontSize={{ base: "2xs", sm: "xs" }} px={{ base: 1, sm: 2 }}>Nombre</Th>
                  <Th fontWeight="bold" minW={{ base: "40px", sm: "80px" }} maxW="80px" w="1%" fontSize={{ base: "2xs", sm: "xs" }} px={{ base: 1, sm: 2 }}>Especie</Th>
                  <Th fontWeight="bold" minW={{ base: "20px", sm: "40px" }} maxW="40px" w="1%" fontSize={{ base: "2xs", sm: "xs" }} px={{ base: 1, sm: 2 }}>Edad</Th>
                  <Th fontWeight="bold" minW={{ base: "40px", sm: "80px" }} maxW="80px" w="1%" fontSize={{ base: "2xs", sm: "xs" }} px={{ base: 1, sm: 2 }}>Estado</Th>
                  <Th fontWeight="bold" minW={{ base: "30px", sm: "60px" }} maxW="60px" w="1%" fontSize={{ base: "2xs", sm: "xs" }} px={{ base: 1, sm: 2 }}>Acciones</Th>
                </Tr>
              </Thead>
              <Tbody>
                {filteredPets.map(pet => (
                  <Tr key={pet._id} _hover={{ bg: "gray.50" }}>
                    <Td pl={{ base: 1, sm: 2 }} pr={1} maxW={{ base: "60px", sm: "80px" }} fontSize={{ base: "2xs", sm: "xs" }} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">{pet.name}</Td>
                    <Td p={1} maxW={{ base: "40px", sm: "80px" }} fontSize={{ base: "2xs", sm: "xs" }} textTransform="capitalize" whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">{pet.species === 'dog' ? 'Perro' : pet.species === 'cat' ? 'Gato' : pet.species}</Td>
                    <Td p={1} maxW={{ base: "20px", sm: "40px" }} fontSize={{ base: "2xs", sm: "xs" }} whiteSpace="nowrap">{pet.age}</Td>
                    <Td p={1} maxW={{ base: "40px", sm: "80px" }} fontSize={{ base: "2xs", sm: "xs" }} whiteSpace="nowrap">{getPetStatusLabel(pet.adoptionStatus)}</Td>
                    <Td pl={1} pr={{ base: 1, sm: 2 }} maxW={{ base: "30px", sm: "60px" }} fontSize={{ base: "2xs", sm: "xs" }}>
                      <Box display={{ base: "flex", sm: "flex" }} flexDirection={{ base: "column", sm: "row" }} gap={1} justifyContent="center" alignItems="center">
                        <Button size={{ base: "2xs", sm: "xs" }} colorScheme="teal" borderRadius="md" onClick={() => handleEdit(pet)} aria-label={`editar-mascota-${pet.name}`} minW={{ base: "36px", sm: "48px" }} mb={{ base: 1, sm: 0 }} fontSize={{ base: "2xs", sm: "xs" }}>Editar</Button>
                        <Button size={{ base: "2xs", sm: "xs" }} colorScheme="red" borderRadius="md" onClick={() => handleDeleteClick(pet._id)} aria-label={`eliminar-mascota-${pet.name}`} minW={{ base: "36px", sm: "48px" }} fontSize={{ base: "2xs", sm: "xs" }}>Eliminar</Button>
                      </Box>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </Box>
        )}
      </Box>
      <Modal isOpen={isOpen} onClose={onClose} isCentered size="lg">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>{modalType === "create" ? "Registrar Mascota" : "Editar Mascota"}</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <PetForm initialData={selectedPet} onSubmit={handleFormSubmit} loading={formLoading} onCancel={onClose} />
          </ModalBody>
        </ModalContent>
      </Modal>

      <Modal isOpen={isDeleteOpen} onClose={onDeleteClose} isCentered>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>¿Seguro que deseas eliminar esta mascota?</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Text>Esta acción no se puede deshacer.</Text>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} bg="#edfffd" color="#466e6c" border="2px solid #466e6c" _hover={{ bg: '#d6f7f4' }} onClick={onDeleteClose}>Cancelar</Button>
            <Button colorScheme="red" onClick={handleDeleteConfirm}>Aceptar</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
      <IconButton
        icon={<ArrowUpIcon boxSize={5} />}
        aria-label="Subir al inicio"
        position="fixed"
        bottom={"64px"}
        right={{ base: 10, md: 32 }}
        colorScheme="teal"
        size="md"
        borderRadius="full"
        boxShadow="lg"
        zIndex={100}
        bg="teal.600"
  _hover={{ bg: "teal.400" }}
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      />
    </Box>
  );
};

export default AdminPets;
