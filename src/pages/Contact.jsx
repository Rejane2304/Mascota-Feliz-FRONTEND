import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Box, Button, FormControl, FormLabel, Input, Textarea, Heading, Alert, AlertIcon, Image } from "@chakra-ui/react";
import mascotaFeliz from "../assets/mascota-feliz.png";

function Contact() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [formClosed, setFormClosed] = useState(false);

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validateName = (name) => name.trim().split(' ').length >= 2 && /^[A-Za-zÁÉÍÓÚáéíóúÑñ ]+$/.test(name);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess("");
    setError("");
    if (!validateName(name)) {
      setError("Por favor ingresa tu nombre completo (solo letras y espacios).");
      return;
    }
    if (!validateEmail(email)) {
      setError("Por favor ingresa un email válido.");
      return;
    }
    if (!message.trim()) {
      setError("Por favor ingresa un mensaje.");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccess("¡Mensaje enviado! Nos pondremos en contacto pronto.");
      setName("");
      setEmail("");
      setMessage("");
      setFormClosed(true);
      setTimeout(() => {
        navigate("/");
      }, 1200);
    }, 1200);
  };

  return (
    <>
      <style>{`
        .contact-no-scroll {
          overflow: hidden !important;
          height: 100vh !important;
        }
      `}</style>
  <Box
    className="contact-no-scroll"
    minH="140vh"
    w="100vw"
    bg="white"
    style={{overflowY: 'auto', margin: 0, padding: 0, display: 'flex', flexDirection: 'column'}}
  >
    <Box
      flex={1}
      w="100vw"
      h="140vh"
      px={0}
      pt={0}
      pb={0}
      display="flex"
      alignItems="center"
      justifyContent="center"
      position="relative"
      zIndex={1}
      overflowY="auto"
      style={{
        overflowY: 'auto',
        margin: 0,
        padding: 0,
        minHeight: '140vh',
        height: '140vh',
      }}
    >
      <Box
        w={["100%", "100%", "400px"]}
        maxW="400px"
        p={[6, 8, 10]}
        pt={[8, 10, 12]}
        pb={[8, 10, 12]}
        borderWidth={2}
        borderRadius="xl"
        boxShadow="lg"
        bg="rgba(255,255,255,0.85)"
        zIndex={2}
        position="relative"
        display="flex"
        flexDirection="column"
        justifyContent="flex-start"
        alignItems="center"
        overflow="visible"
        style={{ height: 'auto', overflow: 'visible' }}
      >
        <Image
          src={mascotaFeliz}
          alt="Imagen de contacto"
          w={["100%", "100%", "400px"]}
          maxW="400px"
          h={["150px", "220px", "260px"]}
          objectFit="cover"
          borderRadius="xl"
          boxShadow="md"
          mb={4}
        />
        <Button
          position="absolute"
          top={2}
          right={2}
          size="sm"
          variant="ghost"
          fontSize="xl"
          onClick={() => window.location.href = '/'}
          zIndex={3}
        >
          ×
        </Button>
        <Heading mb={4} size="md" textAlign="center" fontWeight="bold">
          Contacto
        </Heading>
        {error && (
          <Alert status="error" mb={2}>
            <AlertIcon />
            {error}
          </Alert>
        )}
        <form
          onSubmit={handleSubmit}
          style={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            gap: "12px",
          }}
        >
          {success && (
            <Alert status="success" mb={2}>
              <AlertIcon />
              {success}
            </Alert>
          )}
          <FormControl mb={2} isRequired>
            <FormLabel fontSize="sm">Nombre</FormLabel>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={formClosed}
              size="md"
              borderRadius="md"
              bg="rgba(255,255,255,0.85)"
            />
          </FormControl>
          <FormControl mb={2} isRequired>
            <FormLabel fontSize="sm">Email</FormLabel>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={formClosed}
              size="md"
              borderRadius="md"
              bg="rgba(255,255,255,0.85)"
            />
          </FormControl>
          <FormControl mb={2} isRequired>
            <FormLabel fontSize="sm">Mensaje</FormLabel>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              disabled={formClosed}
              size="md"
              borderRadius="md"
              bg="rgba(255,255,255,0.85)"
            />
          </FormControl>
          {!formClosed && (
            <Button
              colorScheme="teal"
              type="submit"
              isLoading={loading}
              w="100%"
              fontSize="md"
              h="36px"
              borderRadius="md"
            >
              Enviar
            </Button>
          )}
        </form>
      </Box>
    </Box>
  </Box>
    </>
  );
}
export default Contact;