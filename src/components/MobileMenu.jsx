import { IconButton, useDisclosure, Drawer, DrawerOverlay, DrawerContent, DrawerCloseButton, DrawerHeader, DrawerBody, VStack, Button, Box, Image } from "@chakra-ui/react";
import { HamburgerIcon } from "@chakra-ui/icons";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";

export default function MobileMenu({ user, logout }) {
  const { isOpen, onOpen, onClose: onCloseDrawer } = useDisclosure();
  const location = useLocation();
  const navigate = useNavigate();
  return (
    <>
      <IconButton
        icon={<HamburgerIcon />}
        aria-label="Abrir menú"
        variant="ghost"
        color="white"
        _hover={{ bg: "teal.600" }}
        onClick={onOpen}
        fontSize="2xl"
      />
      <Drawer isOpen={isOpen} placement="right" onClose={onCloseDrawer}>
        <DrawerOverlay />
        <DrawerContent bg="teal.500" color="white">
          <DrawerCloseButton />
          <DrawerHeader>
            <Box display="flex" alignItems="center" mb={4}>
              <Image
                src={logo}
                alt="logo"
                boxSize="40px"
                mr={2}
                cursor="pointer"
                onClick={() => {
                  if (location.pathname !== "/") {
                    onCloseDrawer();
                    navigate("/");
                  }
                }}
              />
            </Box>
          </DrawerHeader>
          <DrawerBody>
            <VStack align="stretch" spacing={4}>
              <Button w="100%" bg="white" color="teal.600" _hover={{ bg: "teal.100" }} border="1px solid" borderColor="teal.600" fontSize="lg" mb={2}
                onClick={() => { onCloseDrawer(); navigate('/'); }}>
                Inicio
              </Button>
              <Button w="100%" bg="white" color="teal.600" _hover={{ bg: "teal.100" }} border="1px solid" borderColor="teal.600" fontSize="lg" mb={2}
                onClick={() => { onCloseDrawer(); navigate('/mascotas'); }}>
                Mascotas
              </Button>
              {!user && (
                <Button
                  w="100%"
                  bg="white"
                  color="teal.600"
                  _hover={{ bg: "teal.100" }}
                  border="1px solid"
                  borderColor="teal.600"
                  fontSize="lg"
                  mb={2}
                  onClick={() => {
                    onCloseDrawer();
                    navigate('/login');
                  }}
                >
                  Login
                </Button>
              )}
              {!user && (
                <Button
                  w="100%"
                  bg="white"
                  color="teal.600"
                  _hover={{ bg: "teal.100" }}
                  border="1px solid"
                  borderColor="teal.600"
                  fontSize="lg"
                  mb={2}
                  onClick={() => {
                    onCloseDrawer();
                    navigate('/register');
                  }}
                >
                  Registrarse
                </Button>
              )}
              {user && <Button as={RouterLink} to="/profile" variant="ghost" color="white" _hover={{ bg: "teal.600" }} onClick={onCloseDrawer}>Perfil</Button>}
              {user && user.role === "admin" && (
                <>
                  <Button as={RouterLink} to="/admin/mascotas" variant="ghost" color="white" _hover={{ bg: "teal.600" }} onClick={onCloseDrawer}>Admin Mascotas</Button>
                  <Button as={RouterLink} to="/admin/usuarios" variant="ghost" color="white" _hover={{ bg: "teal.600" }} onClick={onCloseDrawer}>Admin Usuarios</Button>
                  <Button as={RouterLink} to="/admin/adopciones" variant="ghost" color="white" _hover={{ bg: "teal.600" }} onClick={onCloseDrawer}>Gestión Adopciones</Button>
                </>
              )}
              {user && <Button variant="outline" colorScheme="teal" onClick={() => { onCloseDrawer(); logout(); }}>Logout</Button>}
              <Button w="100%" bg="white" color="teal.600" _hover={{ bg: "teal.100" }} border="1px solid" borderColor="teal.600" fontSize="lg" mb={2}
                onClick={() => { onCloseDrawer(); navigate('/contact'); }}>
                Contacto
              </Button>
            </VStack>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </>
  );
}