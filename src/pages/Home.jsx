import { Box, Heading, Text, Button, IconButton } from "@chakra-ui/react";
import { ArrowUpIcon } from "@chakra-ui/icons";
import { useNavigate } from "react-router-dom";
import mascotaFeliz from "../assets/mascota-feliz.png";

const Home = () => {
  const navigate = useNavigate();
  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  return (
    <Box
      w="100vw"
      minH="60vh"
      px={0}
      pt={0}
      m={0}
      borderRadius={0}
      boxShadow="lg"
      bg="white"
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="flex-start"
      maxW="100vw"
      gap={8}
      position="relative"
    >
      <Heading as="h2" size="2xl" mt={0} mb={4} color="teal.700" textAlign="center" fontWeight="extrabold" letterSpacing="wide">
        ¡Bienvenido a <span style={{ color: '#F7B32B' }}>MASCOTA FELIZ</span>!
      </Heading>
      <Heading as="h1" size="md" mb={2} color="teal.600" textAlign="center" fontWeight="bold" mt={0}>
        ¡Haz la diferencia, adopta amor!
      </Heading>
      <img
        src={mascotaFeliz}
        alt="Adopta una mascota"
        style={{ width: "90vw", maxWidth: "90vw", height: "auto", display: "block", marginTop: "32px", marginBottom: 0, marginLeft: "auto", marginRight: "auto", padding: 0, borderRadius: 0, boxShadow: "none", objectFit: "contain" }}
      />
      <Text fontSize="lg" mb={4} color="gray.600" textAlign="center" maxW="700px" fontWeight="medium">
        El lugar donde el amor y la esperanza se encuentran para transformar vidas. Aquí puedes adoptar, ayudar y ser parte de una comunidad que cree en segundas oportunidades para cada mascota.
      </Text>
      <Text fontSize="lg" mb={2} color="gray.700" textAlign="center" maxW="700px">
        En <span style={{ color: '#F7B32B', fontWeight: 'bold' }}>MASCOTA FELIZ</span> creemos que cada mascota merece un hogar lleno de amor y cuidado. Aquí tienes la oportunidad de cambiar una vida y llenar la tuya de alegría, adoptando a un compañero fiel que te espera con esperanza. Únete a nuestra comunidad y sé el motivo de una nueva historia de felicidad. ¡Adopta, comparte y transforma vidas!
      </Text>
      <Button colorScheme="teal" size="lg" onClick={() => navigate("/mascotas")}>Ver Mascotas</Button>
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
        onClick={handleScrollTop}
      />
    </Box>
  );
};

export default Home;
