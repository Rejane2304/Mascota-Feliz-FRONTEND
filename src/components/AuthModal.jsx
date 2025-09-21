import { useState } from "react";
import {
  Modal, ModalOverlay, ModalContent, ModalHeader, ModalBody, ModalCloseButton, Tabs, TabList, TabPanels, Tab, TabPanel,
  Box, Button, FormControl, FormLabel, Input, InputGroup, InputRightElement, IconButton, Alert, AlertIcon
} from "@chakra-ui/react";
import { ViewIcon, ViewOffIcon } from "@chakra-ui/icons";
import { useAuth } from "../hooks/useAuth";
import { requestRegister } from "../services/api";

const AuthModal = ({ isOpen, onClose, onSuccess }) => {
  const { login } = useAuth();
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regError, setRegError] = useState("");
  const [regLoading, setRegLoading] = useState(false);
  const [regImage, setRegImage] = useState(null);
  const [regPreview, setRegPreview] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);
    try {
      await login(loginEmail, loginPassword);
      onClose();
      if (onSuccess) onSuccess();
    } catch {
      setLoginError("Credenciales incorrectas");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegError("");
    setRegLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", regName);
      formData.append("email", regEmail);
      formData.append("password", regPassword);
      if (regImage) formData.append("image", regImage);
      await requestRegister(formData);
      await login(regEmail, regPassword);
      onClose();
      if (onSuccess) onSuccess();
    } catch {
      setRegError("No se pudo registrar. ¿El email ya existe?");
    } finally {
      setRegLoading(false);
    }
  };

  const handleRegImageChange = (e) => {
    const file = e.target.files[0];
    setRegImage(file);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setRegPreview(reader.result);
      reader.readAsDataURL(file);
    } else {
      setRegPreview(null);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay />
      <ModalContent maxW="xs">
        <ModalHeader textAlign="center">Iniciar sesión o Registrarse</ModalHeader>
        <ModalCloseButton />
        <ModalBody pb={6}>
          <Tabs isFitted variant="enclosed">
            <TabList mb={4}>
              <Tab _selected={{ color: 'teal.500', fontWeight: 'bold' }}>Login</Tab>
              <Tab _selected={{ color: 'teal.500', fontWeight: 'bold' }}>Registrarse</Tab>
            </TabList>
            <TabPanels>
              <TabPanel>
                <form onSubmit={handleLogin}>
                  <FormControl mb={4} isRequired>
                    <FormLabel>Email</FormLabel>
                    <Input type="email" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} />
                  </FormControl>
                  <FormControl mb={4} isRequired>
                    <FormLabel>Contraseña</FormLabel>
                    <InputGroup>
                      <Input
                        type={showLoginPassword ? "text" : "password"}
                        value={loginPassword}
                        onChange={e => setLoginPassword(e.target.value)}
                      />
                      <InputRightElement>
                        <IconButton
                          variant="ghost"
                          aria-label={showLoginPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                          icon={showLoginPassword ? <ViewOffIcon /> : <ViewIcon />}
                          onClick={() => setShowLoginPassword((v) => !v)}
                          tabIndex={-1}
                          size="sm"
                        />
                      </InputRightElement>
                    </InputGroup>
                  </FormControl>
                  {loginError && <Alert status="error" mb={4}><AlertIcon />{loginError}</Alert>}
                  <Button colorScheme="teal" type="submit" isLoading={loginLoading} w="100%">Entrar</Button>
                </form>
              </TabPanel>
              <TabPanel>
                <form onSubmit={handleRegister}>
                  <FormControl mb={4} isRequired>
                    <FormLabel>Nombre</FormLabel>
                    <Input value={regName} onChange={e => setRegName(e.target.value)} />
                  </FormControl>
                  <FormControl mb={4} isRequired>
                    <FormLabel>Email</FormLabel>
                    <Input type="email" value={regEmail} onChange={e => setRegEmail(e.target.value)} />
                  </FormControl>
                  <FormControl mb={4} isRequired>
                    <FormLabel>Contraseña</FormLabel>
                    <InputGroup>
                      <Input
                        type={showRegPassword ? "text" : "password"}
                        value={regPassword}
                        onChange={e => setRegPassword(e.target.value)}
                      />
                      <InputRightElement>
                        <IconButton
                          variant="ghost"
                          aria-label={showRegPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                          icon={showRegPassword ? <ViewOffIcon /> : <ViewIcon />}
                          onClick={() => setShowRegPassword((v) => !v)}
                          tabIndex={-1}
                          size="sm"
                        />
                      </InputRightElement>
                    </InputGroup>
                  </FormControl>
                  <FormControl mb={4}>
                    <FormLabel>Imagen de perfil</FormLabel>
                    <Input type="file" accept="image/*" onChange={handleRegImageChange} />
                    {regPreview && (
                      <Box mt={2} display="flex" justifyContent="center">
                        <img src={regPreview} alt="preview" style={{ width: 60, height: 60, borderRadius: "50%", objectFit: "cover" }} />
                      </Box>
                    )}
                  </FormControl>
                  {regError && <Alert status="error" mb={4}><AlertIcon />{regError}</Alert>}
                  <Button colorScheme="teal" type="submit" isLoading={regLoading} w="100%">Registrarse</Button>
                </form>
              </TabPanel>
            </TabPanels>
          </Tabs>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

export default AuthModal;
