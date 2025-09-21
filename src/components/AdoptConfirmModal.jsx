import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  Box,
  Text,
  Image,
  Button
} from "@chakra-ui/react";

const AdoptConfirmModal = ({ isOpen, onClose, pet, onConfirm, loading, successMsg, errorMsg }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay />
      <ModalContent maxW="sm">
  <ModalHeader fontSize={{ base: "2xl", md: "3xl" }} fontWeight="bold">Solicitud de adopción</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <Box display="flex" flexDirection="column" alignItems="center" gap={3}>
            <Image
              src={pet.image?.url || "https://via.placeholder.com/300x200?text=Mascota"}
              alt={pet.name}
              boxSize="120px"
              borderRadius="xl"
              objectFit="cover"
              mb={2}
            />
            <Text fontWeight="bold" fontSize={{ base: "2xl", md: "3xl" }} color="teal.700">{pet.name}</Text>
            <Text color="gray.600">Especie: {pet.species === 'dog' ? 'Perro' : pet.species === 'cat' ? 'Gato' : pet.species}</Text>
            <Text color="gray.600">Edad: {pet.age} años</Text>
            {pet.breed && <Text color="gray.500">Raza: {pet.breed}</Text>}
              
            <Box mt={4} p={2} bg="yellow.100" borderRadius="md" textAlign="center" color="yellow.800" fontWeight="bold">
              ¿Estás seguro que deseas adoptar esta mascota?
            </Box>
            {errorMsg && (
              <Box mt={3} p={2} bg="red.100" borderRadius="md" textAlign="center" color="red.800" fontWeight="bold" role="alert" aria-label="feedback-error">
                {errorMsg}
              </Box>
            )}
            {successMsg && (
              <Box mt={3} p={2} bg="teal.100" borderRadius="md" textAlign="center" color="teal.800" fontWeight="bold" role="alert" aria-label="feedback-exito">
                {successMsg}
              </Box>
            )}
          </Box>
        </ModalBody>
        <ModalFooter display="flex" flexDirection="column" gap={2}>
          <Button colorScheme="teal" w="60%" minW="120px" mx="auto" onClick={onConfirm} isLoading={loading} fontSize={{ base: "md", md: "lg" }} fontWeight="bold">
            Enviar solicitud
          </Button>
            <Button w="60%" minW="120px" mx="auto" onClick={onClose} bg="#edfffd" color="#466e6c" border="2px solid #466e6c" _hover={{ bg: '#d6f7f4' }}>
              Cancelar
            </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default AdoptConfirmModal;
