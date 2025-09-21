import { useState, useEffect } from "react";
import { isNameCapitalized } from "../utils/nameHelpers";

import { Box, Button, FormControl, FormLabel, Input, VStack, Image, InputGroup, InputRightElement, IconButton } from "@chakra-ui/react";
import { useColorMode } from "@chakra-ui/react";
import ReactSelect from "react-select";
import { ViewIcon, ViewOffIcon } from "@chakra-ui/icons";

const UserForm = ({ initialData, onSubmit, loading, isEdit = false, onCancel }) => {
  const { colorMode } = useColorMode();
  const safeData = initialData || {};
  const [name, setName] = useState(safeData.name || "");
  const [email, setEmail] = useState(safeData.email || "");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState(safeData.role || "user");
  const [showPassword, setShowPassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(safeData.image?.url || null);

  useEffect(() => {
    const d = initialData || {};
    setName(d.name || "");
    setEmail(d.email || "");
    setRole(d.role || "user");
    setPreview(d.image?.url || null);
  }, [initialData]);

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

  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  async function emailExists(email) {
    try {
      const res = await fetch(`http://localhost:3000/api/users?email=${encodeURIComponent(email)}`);
      const data = await res.json();
      return Array.isArray(data) && data.some(u => u.email === email);
    } catch {
      return false;
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!name.trim() || !email.trim() || (!isEdit && !password.trim()) || !role.trim()) {
      setError("Debes completar todos los campos obligatorios.");
      return;
    }
    if (!isNameCapitalized(name)) {
      setError("El nombre debe tener la primera letra de cada palabra en mayúscula y el resto en minúscula. Ejemplo: 'Juan Pérez'.");
      return;
    }
    if (!isEdit && await emailExists(email)) {
      setError("El correo ya está registrado.");
      return;
    }
    const formData = new FormData();
    formData.append("name", name);
    formData.append("email", email);
    if (!isEdit && password) formData.append("password", password);
    if (isEdit && newPassword) formData.append("password", newPassword);
    formData.append("role", role);
    if (image) formData.append("image", image);
    try {
      await onSubmit(formData);
      setSuccess(isEdit ? "Perfil actualizado correctamente." : "Usuario registrado correctamente.");
      setPassword("");
      setNewPassword("");
    } catch (err) {
      setError(err?.response?.data?.message || "Ocurrió un error al guardar. Intenta nuevamente.");
    }
  };

  return (
  <Box as="form" onSubmit={handleSubmit} w="100%" maxW={{ base: "100vw", sm: "400px", md: "500px" }} bg={colorMode === "light" ? "white" : "gray.800"} borderRadius="xl" boxShadow={colorMode === "light" ? "md" : "dark-lg"} p={{ base: 2, sm: 4, md: 6 }} mt={0} mb={2} overflowX="auto">
  <VStack spacing={{ base: 2, sm: 3, md: 4 }} align="stretch">
        {error && (
          <Box color="red.500" fontWeight="bold" mb={2}>
            {error}
          </Box>
        )}
        {success && (
          <Box color="green.500" fontWeight="bold" mb={2}>
            {success}
          </Box>
        )}
        <FormControl isRequired>
          <FormLabel>Nombre</FormLabel>
          <Input value={name} onChange={e => setName(e.target.value)} />
        </FormControl>
        <FormControl isRequired>
          <FormLabel>Email</FormLabel>
          <Input type="email" value={email} onChange={e => setEmail(e.target.value)} />
        </FormControl>
        {!isEdit && (
          <FormControl isRequired>
            <FormLabel>Contraseña</FormLabel>
            <InputGroup>
              <Input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
              <InputRightElement>
                <IconButton
                  variant="ghost"
                  aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                  icon={showPassword ? <ViewOffIcon /> : <ViewIcon />}
                  onClick={() => setShowPassword(v => !v)}
                  tabIndex={-1}
                  size="sm"
                />
              </InputRightElement>
            </InputGroup>
          </FormControl>
        )}
        {isEdit && (
          <FormControl>
            <FormLabel>Nueva contraseña</FormLabel>
            <InputGroup>
              <Input
                type={showNewPassword ? "text" : "password"}
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                placeholder="Dejar vacío para no cambiar"
              />
              <InputRightElement>
                <IconButton
                  variant="ghost"
                  aria-label={showNewPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                  icon={showNewPassword ? <ViewOffIcon /> : <ViewIcon />}
                  onClick={() => setShowNewPassword(v => !v)}
                  tabIndex={-1}
                  size="sm"
                />
              </InputRightElement>
            </InputGroup>
          </FormControl>
        )}
        <FormControl isRequired>
          <FormLabel>Rol</FormLabel>
          <ReactSelect
            options={[
              { value: "user", label: "Usuario" },
              { value: "admin", label: "Administrador" }
            ]}
            value={role === "admin" ? { value: "admin", label: "Administrador" } : { value: "user", label: "Usuario" }}
            onChange={opt => setRole(opt.value)}
            placeholder="Selecciona rol"
            styles={{
              control: (base, state) => ({
                ...base,
                background: "#fff",
                borderColor: state.isFocused ? "#319795" : "#319795",
                boxShadow: state.isFocused ? "0 0 0 1.5px #319795" : undefined,
                color: "#234E52",
                minHeight: 40,
              }),
              menu: (base) => ({
                ...base,
                background: "#fff",
                color: "#234E52",
                zIndex: 10,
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
              }),
              singleValue: (base) => ({
                ...base,
                color: "#234E52",
                fontWeight: "bold",
              }),
              placeholder: (base) => ({
                ...base,
                color: "#A0AEC0",
              }),
            }}
          />
        </FormControl>
        <FormControl>
          <FormLabel>Imagen</FormLabel>
          <Input type="file" accept="image/*" onChange={handleImageChange} />
          {preview && (
            <Image src={preview} alt="preview" boxSize="80px" mt={2} borderRadius="full" objectFit="cover" />
          )}
        </FormControl>
        <Box display="flex" flexDirection={{ base: "column", sm: "row" }} gap={2} w="100%">
          <Button colorScheme="teal" type="submit" isLoading={loading} flex={1} minW={0} mb={{ base: 2, sm: 0 }}>
            Guardar
          </Button>
          <Button
            flex={1}
            minW={0}
            onClick={() => onCancel && onCancel()}
            bg="#edfffd"
            color="#466e6c"
            border="2px solid #466e6c"
            _hover={{ bg: "#d6f7f4" }}>
              Cancelar
          </Button>
        </Box>
      </VStack>
    </Box>
  );
};

export default UserForm;
