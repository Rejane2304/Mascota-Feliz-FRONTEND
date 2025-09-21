import React from "react";
import { Box, Flex, Link, Button, Image, Show, Hide, Menu, MenuButton, MenuList, MenuItem } from "@chakra-ui/react";
import { ChevronDownIcon } from "@chakra-ui/icons";
import MobileMenu from "./MobileMenu";
import logo from "../assets/logo.png";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const Navbar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [, setForceUpdate] = React.useState(0);
  React.useEffect(() => {
    const handleUserLoggedIn = () => {
      setForceUpdate(f => f + 1);
    };
    window.addEventListener("userLoggedIn", handleUserLoggedIn);
    return () => {
      window.removeEventListener("userLoggedIn", handleUserLoggedIn);
    };
  }, []);
  return (
    <Box as="header" bg="teal.600" color="white" py={0} px={[2, 8]} w="100%" boxShadow="md" position="fixed" top={0} left={0} zIndex={1000}>
      <Flex align="center" justify="space-between" minH="100px">
        <Link as={RouterLink} to="/">
          <Image src={logo} alt="Mascota Feliz" className="navbar-logo" h="90px" maxH="90px" objectFit="contain" style={{ height: '100%' }} />
        </Link>
        <Show above="md">
          <Flex className="navbar-links" w="100%" justify="flex-end">
            <Flex gap={[2, 4]} align="center">
              <Link as={RouterLink} to="/" color="white">Inicio</Link>
              <Link as={RouterLink} to="/mascotas" color="white">Mascotas</Link>
              {user && user.role === "admin" ? (
                <Menu>
                      <MenuButton as={Button} bg="white" color="teal.600" _hover={{ bg: "teal.100" }} border="1px solid" borderColor="teal.600" fontSize="md" px={4} py={2} borderRadius="md" rightIcon={<ChevronDownIcon />}>
                        Hola, {user.name.split(' ')[0]}
                      </MenuButton>
                  <MenuList bg="white" borderColor="teal.600">
                    <MenuItem as={RouterLink} to="/profile" _hover={{ bg: "teal.100", color: "teal.700" }} color="teal.600">Perfil Admin</MenuItem>
                    <MenuItem as={RouterLink} to="/admin/mascotas" _hover={{ bg: "teal.100", color: "teal.700" }} color="teal.600">Gestión Mascotas</MenuItem>
                    <MenuItem as={RouterLink} to="/admin/usuarios" _hover={{ bg: "teal.100", color: "teal.700" }} color="teal.600">Gestión Usuarios</MenuItem>
                    <MenuItem as={RouterLink} to="/admin/adopciones" _hover={{ bg: "teal.100", color: "teal.700" }} color="teal.600">Gestión Adopciones</MenuItem>
                  </MenuList>
                </Menu>
              ) : (
                user && (
                  <Menu>
                    <MenuButton as={Button} bg="white" color="teal.600" _hover={{ bg: "teal.100" }} border="1px solid" borderColor="teal.600" fontSize="md" px={4} py={2} borderRadius="md">
                          Hola, {user.name.split(' ')[0]} <ChevronDownIcon ml={2} />
                    </MenuButton>
                    <MenuList bg="white" borderColor="teal.600">
                      <MenuItem as={RouterLink} to="/profile" _hover={{ bg: "teal.100", color: "teal.700" }} color="teal.600">Perfil</MenuItem>
                    </MenuList>
                  </Menu>
                )
              )}          
              {!user && (
                <Button
                  className="navbar-btn"
                  bg="white"
                  color="teal.600"
                  _hover={{ bg: "teal.100" }}
                  border="1px solid"
                  borderColor="teal.600"
                  fontSize="lg"
                  onClick={() => navigate('/login')}
                >
                  Login
                </Button>
              )}
              {!user && (
                <Button
                  className="navbar-btn"
                  bg="white"
                  color="teal.600"
                  _hover={{ bg: "teal.100" }}
                  border="1px solid"
                  borderColor="teal.600"
                  fontSize="lg"
                  onClick={() => navigate('/register')}
                  display={{ base: "none", md: "inline-flex" }}
                >
                  Registrarse
                </Button>
              )}
              <Button
                className="navbar-btn"
                bg="white"
                color="teal.600"
                _hover={{ bg: "teal.100" }}
                border="1px solid"
                borderColor="teal.600"
                fontSize="lg"
                onClick={() => navigate('/contact')}
              >
                Contacto
              </Button>
              {user && (
                <Button className="navbar-btn" onClick={logout} bg="white" color="teal.600" _hover={{ bg: "teal.100" }} border="1px solid" borderColor="teal.600" fontSize="lg">Logout</Button>
              )}
            </Flex>
          </Flex>
        </Show>
        <Hide above="md">
          <MobileMenu user={user} logout={logout} navigate={navigate} />
        </Hide>
      </Flex>
    </Box>
  );
};

export default Navbar;