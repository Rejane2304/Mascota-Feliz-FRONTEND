import { toPetStatusEs } from "../utils/statusHelpers";
import { useEffect, useState, useCallback } from "react";
import usePetUpdate from "../context/usePetUpdate.js";
import { SimpleGrid, Box, Heading, Spinner, Alert, AlertIcon, Flex, extendTheme, ChakraProvider, IconButton } from "@chakra-ui/react";
import PetCard from "../components/PetCard";
import { ArrowUpIcon } from "@chakra-ui/icons";
import { fetchPets } from "../services/api";
import ReactSelect from "react-select";

const customTheme = extendTheme({
  components: {
    Select: {
      baseStyle: {},
      variants: {},
      defaultProps: {},
      parts: ["field", "icon"],
      sizes: {},
    },
  },
});

const speciesOptions = [
  { value: "", label: "Todas las mascotas" },
  { value: "dog", label: "Perro" },
  { value: "cat", label: "Gato" },
];

const statusOptions = [
  { value: "", label: "Todas las mascotas" },
  { value: "disponible", label: "Disponibles" },
  { value: "en proceso", label: "En proceso" },
  { value: "adoptado", label: "Adoptados" },
];

const PetList = () => {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [species, setSpecies] = useState("");
  const [status, setStatus] = useState("");
  const { petUpdateFlag } = usePetUpdate();

  const loadPets = useCallback(() => {
    setLoading(true);
    
    const filters = {};
    if (species && species.trim()) filters.species = species;
    if (status && status.trim()) filters.status = status;
    
    fetchPets(filters)
      .then(res => {
        setPets(res.data || []);
      })
      .catch(() => setError("No se pudieron cargar las mascotas"))
      .finally(() => setLoading(false));
  }, [species, status]);

  useEffect(() => {
    loadPets();
  }, [loadPets, petUpdateFlag]);

  const getPetStatusLabel = (status) => toPetStatusEs(status);

  const filteredPets = pets.sort((a, b) => a.name.localeCompare(b.name));

  const handleAdopted = () => {
    loadPets();
  };

  if (loading) return <Spinner size="xl" mt={10} />;
  if (error) return <Alert status="error" mt={10}><AlertIcon />{error}</Alert>;

  return (
    <ChakraProvider theme={customTheme}>
              <Box minH="calc(100vh - 80px - 56px)" w="100vw" bg="transparent" px={[2, 4]} py={0} mt="-30px" position="relative">
          <Heading mb={2} textAlign="left">Lista de Mascotas</Heading>
  <Flex mb={6} gap={4} flexWrap="wrap" justify="flex-start" align="center" mt={2}>
          <Box minW="140px" maxW="180px">
            <ReactSelect
              options={speciesOptions}
              isClearable={false}
              placeholder="Filtrar por especie"
              value={speciesOptions.find(opt => opt.value === species) || speciesOptions[0]}
              onChange={opt => setSpecies(opt.value)}
              styles={{
                control: (base, state) => ({
                  ...base,
                  background: "#fff",
                  borderColor: state.isFocused ? "#319795" : "#319795",
                  boxShadow: state.isFocused ? "0 0 0 1px #319795" : undefined,
                  color: "#234E52",
                  minHeight: 26,
                  fontSize: 14,
                  padding: "0 4px"
                }),
                menu: (base) => ({
                  ...base,
                  background: "#fff",
                  color: "#234E52",
                  zIndex: 10,
                  fontSize: 14,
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
                  fontSize: 14,
                  padding: "6px 10px"
                }),
                singleValue: (base) => ({
                  ...base,
                  color: "#234E52",
                  fontSize: 14,
                }),
                placeholder: (base) => ({
                  ...base,
                  color: "#A0AEC0",
                  fontSize: 14,
                }),
              }}
            />
          </Box>
          <Box minW="140px" maxW="180px">
            <ReactSelect
              options={statusOptions}
              isClearable={false}
              placeholder="Filtrar por estado"
              value={statusOptions.find(opt => opt.value === status) || statusOptions[0]}
              onChange={opt => setStatus(opt.value)}
              styles={{
                control: (base, state) => ({
                  ...base,
                  background: "#fff",
                  borderColor: state.isFocused ? "#319795" : "#319795",
                  boxShadow: state.isFocused ? "0 0 0 1px #319795" : undefined,
                  color: "#234E52",
                  minHeight: 26,
                  fontSize: 14,
                  padding: "0 4px"
                }),
                menu: (base) => ({
                  ...base,
                  background: "#fff",
                  color: "#234E52",
                  zIndex: 10,
                  fontSize: 14,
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
                  fontSize: 14,
                  padding: "6px 10px"
                }),
                singleValue: (base) => ({
                  ...base,
                  color: "#234E52",
                  fontSize: 14,
                }),
                placeholder: (base) => ({
                  ...base,
                  color: "#A0AEC0",
                  fontSize: 14,
                }),
              }}
            />
          </Box>
        </Flex>
        {filteredPets.length === 0 ? (
          <Box mt={6} color="gray.600" fontWeight="bold" fontSize="lg" textAlign="center">
            {species && status
              ? "No hay mascotas de esa especie y estado actualmente."
              : species
              ? "No hay mascotas de esa especie actualmente."
              : status === "adoptado"
              ? "No hay mascotas adoptadas actualmente."
              : status === "en proceso"
              ? "No hay mascotas en proceso actualmente."
              : status
              ? "No hay mascotas con ese estado actualmente."
              : "No hay mascotas actualmente."}
          </Box>
        ) : (
          <SimpleGrid columns={[1, 2, 3]} spacing={6} justifyItems="center">
            {filteredPets.map(pet => (
              <PetCard key={pet._id} pet={{ ...pet, adoptionStatusLabel: getPetStatusLabel(pet.adoptionStatus) }} onAdopted={handleAdopted} />
            ))}
          </SimpleGrid>
        )}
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
    </ChakraProvider>
  );
};

export default PetList;
