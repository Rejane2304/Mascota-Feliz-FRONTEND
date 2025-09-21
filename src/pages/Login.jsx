import { useState } from "react";
import { Box, Heading, FormControl, FormLabel, Input, Button, Text, Alert, AlertIcon, IconButton, InputGroup, InputRightElement } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { CloseIcon, ViewIcon, ViewOffIcon } from "@chakra-ui/icons";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validatePassword = (password) => password.length >= 8 && /[A-Z]/.test(password) && /[a-z]/.test(password) && /\d/.test(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!validateEmail(email)) {
      setError("Por favor ingresa un email válido.");
      return;
    }
    if (!validatePassword(password)) {
      setError("La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula y un número.");
      return;
    }
    setLoading(true);
    try {
      const user = await login(email, password);
      if (user) {
        if (user.role === "admin") {
          navigate("/admin/adopciones");
        } else {
          navigate("/mascotas");
        }
      } else {
        setError("Credenciales incorrectas. Intenta nuevamente.");
      }
  } catch {
      setError("Credenciales incorrectas. Intenta nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box display="flex" alignItems="center" justifyContent="center">
      <Box
        w={["100%", "100%", "400px"]}
        maxW="400px"
        p={[2, 3, 4]}
        borderWidth={2}
        borderRadius="xl"
        boxShadow="lg"
        bg="rgba(255,255,255,0.85)"
        zIndex={2}
        position="relative"
        display="flex"
        flexDirection="column"
        justifyContent="center"
        alignItems="center"
        overflow="hidden"
        style={{ overflow: 'hidden', minHeight: '320px', height: 'auto' }}
        mb="32px"
      >
        <Button
          aria-label="Cerrar login"
          position="absolute"
          top={3}
          right={3}
          size="sm"
          colorScheme="gray"
          variant="ghost"
          onClick={() => window.location.href = "/mascotas"}
          zIndex={2}
        >
          <CloseIcon />
        </Button>
        <Heading mb={6} color="teal.700" textAlign="center">Iniciar sesión</Heading>
        {error && (
          <Alert status="error" mb={4} borderRadius="md">
            <AlertIcon />
            {error}
          </Alert>
        )}
        <form onSubmit={handleSubmit} style={{ width: '100%' }}>
          <FormControl mb={4} isRequired>
            <FormLabel>Email</FormLabel>
            <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Correo electrónico" />
          </FormControl>
          <FormControl mb={2} isRequired>
            <FormLabel fontSize="sm">Contraseña</FormLabel>
            <InputGroup>
              <Input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                size="md"
                borderRadius="md"
                bg="rgba(255,255,255,0.85)"
                pr="2.5rem"
              />
              <InputRightElement>
                <IconButton
                  aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                  icon={showPassword ? <ViewOffIcon /> : <ViewIcon />}
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                />
              </InputRightElement>
            </InputGroup>
          </FormControl>
          <Button colorScheme="teal" type="submit" isLoading={loading} w="100%">Entrar</Button>
        </form>
        <Text mt={4} textAlign="center" color="gray.600">¿No tienes cuenta? <Button variant="link" colorScheme="teal" onClick={() => navigate("/register")}>Regístrate</Button></Text>
      </Box>
    </Box>
  );
};

export default Login;
