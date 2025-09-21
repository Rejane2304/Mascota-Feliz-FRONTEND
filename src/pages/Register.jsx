import { useState } from "react";
import { Box, Heading, FormControl, FormLabel, Input, Button, Text, Alert, AlertIcon, IconButton, InputGroup, InputRightElement, Image } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { requestRegister } from "../services/api";
import { CloseIcon, ViewIcon, ViewOffIcon } from "@chakra-ui/icons";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setImage(file);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(file);
    } else {
      setPreview(null);
    }
  };

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validateName = (name) => name.trim().split(' ').length >= 2 && /^[A-Za-zÁÉÍÓÚáéíóúÑñ ]+$/.test(name);
  const validatePassword = (password) => password.length >= 8 && /[A-Z]/.test(password) && /[a-z]/.test(password) && /\d/.test(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      if (!validateName(name)) {
        setError("Por favor ingresa tu nombre completo (solo letras y espacios).");
        setLoading(false);
        return;
      }
      if (!validateEmail(email)) {
        setError("Por favor ingresa un email válido.");
        setLoading(false);
        return;
      }
      if (!validatePassword(password)) {
        setError("La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula y un número.");
        setLoading(false);
        return;
      }
      const formData = new FormData();
      formData.append("name", name);
      formData.append("email", email);
      formData.append("password", password);
      if (image) formData.append("image", image);
      const res = await requestRegister(formData);
      if (res.status === 201 && res.data && res.data.token) {
        setSuccess("¡Registro exitoso! Iniciando sesión...");
        localStorage.setItem("token", res.data.token);
        setTimeout(() => navigate("/mascotas"), 1200);
      } else {
        setError("No se pudo registrar. Intenta nuevamente.");
      }
    } catch (err) {
      if (err?.response?.status === 409) {
        setError("El correo ya está registrado. Inicia sesión o usa otro correo.");
      } else {
        setError(err?.response?.data?.message || "Error al registrar");
      }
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
        style={{ overflow: 'hidden', minHeight: '340px', height: 'auto' }}
      >
        <Button
          aria-label="Cerrar registro"
          position="absolute"
          top={3}
          right={3}
          size="sm"
          colorScheme="gray"
          variant="ghost"
          onClick={() => navigate("/mascotas")}
          zIndex={2}
        >
          <CloseIcon />
        </Button>
        <Heading mb={6} color="teal.700" textAlign="center">Registrarse</Heading>
        {error && (
          <Alert status="error" mb={4} borderRadius="md">
            <AlertIcon />
            {error}
          </Alert>
        )}
        {success && (
          <Alert status="success" mb={4} borderRadius="md">
            <AlertIcon />
            {success}
          </Alert>
        )}
        <form onSubmit={handleSubmit} encType="multipart/form-data" style={{ width: '100%' }}>
          <FormControl mb={4} isRequired>
            <FormLabel>Nombre</FormLabel>
            <Input value={name} onChange={e => setName(e.target.value)} placeholder="Nombre completo" />
          </FormControl>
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
          <FormControl mb={4}>
            <FormLabel>Imagen de perfil</FormLabel>
            <Input type="file" accept="image/*" onChange={handleImageChange} />
            {preview && (
              <Box mt={2} display="flex" justifyContent="center">
                <Image src={preview} alt="preview" style={{ width: 60, height: 60, borderRadius: "50%", objectFit: "cover" }} />
              </Box>
            )}
          </FormControl>
          <Button colorScheme="teal" type="submit" isLoading={loading} w="100%">Registrarse</Button>
        </form>
        <Text mt={4} textAlign="center" color="gray.600">¿Ya tienes cuenta? <Button variant="link" colorScheme="teal" onClick={() => navigate("/login")}>Iniciar sesión</Button></Text>
      </Box>
    </Box>
  );
};

export default Register;
