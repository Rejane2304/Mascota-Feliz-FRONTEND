import { Box, Text } from "@chakra-ui/react";

const Footer = () => (
  <Box as="footer" bg="teal.600" color="white" py={4} textAlign="center">
    <Text fontSize="sm">&copy; {new Date().getFullYear()} Mascota Feliz. Todos los derechos reservados.</Text>
  </Box>
);

export default Footer;
