import { useEffect, useState, useCallback } from "react";
import usePetUpdate from "../context/usePetUpdate.js";
import { Box, Heading, Button, Table, Thead, Tbody, Tr, Th, Td, Spinner, useToast, Modal, ModalOverlay, ModalContent, ModalHeader, ModalBody, ModalFooter, ModalCloseButton, useDisclosure, Alert, AlertIcon, Text, IconButton } from "@chakra-ui/react";
import { ArrowUpIcon } from "@chakra-ui/icons";
import { fetchUsers, deleteUser, registerUser, updateUser } from "../services/api.js";
import UserForm from "../components/UserForm.jsx";
import { useAuth } from "../hooks/useAuth.js";

const AdminUsers = () => {
  const { user } = useAuth();
  const { triggerPetUpdate } = usePetUpdate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterName, setFilterName] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [modalType, setModalType] = useState(null); 
  const [formLoading, setFormLoading] = useState(false);
  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const {
    isOpen: isDeleteOpen,
    onOpen: onDeleteOpen,
    onClose: onDeleteClose
  } = useDisclosure();
  const [userToDelete, setUserToDelete] = useState(null);

  const fetchUsersList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchUsers();
      setUsers(res.data);
    } catch {
      toast({ title: "Error al cargar usuarios", status: "error" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchUsersList();
  }, [fetchUsersList]);

  const handleCreate = () => {
    setSelectedUser(null);
    setModalType("create");
    onOpen();
  };

  const handleEdit = (user) => {
    setSelectedUser(user);
    setModalType("edit");
    onOpen();
  };

  const handleDeleteClick = (userId) => {
    setUserToDelete(userId);
    onDeleteOpen();
  };

  const handleDeleteConfirm = async () => {
    if (!userToDelete) return;
    try {
      const token = localStorage.getItem("token");
      await deleteUser(userToDelete, token);
      toast({ title: "Usuario eliminado", status: "info" });
      fetchUsersList();
      triggerPetUpdate(); 
    } catch {
      toast({ title: "Error al eliminar", status: "error" });
    } finally {
      setUserToDelete(null);
      onDeleteClose();
    }
  };

  const handleFormSubmit = async (formData) => {
    setFormLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (modalType === "create") {
        const res = await registerUser(formData, token);
        if (res.status !== 201) throw new Error(res.data.message);
        toast({ title: "Usuario creado", status: "success" });
      } else if (modalType === "edit" && selectedUser) {
        const res = await updateUser(selectedUser._id, formData, token);
        if (res.status !== 200) throw new Error(res.data.message);
        toast({ title: "Usuario actualizado", status: "success" });
      }
      fetchUsersList();
      triggerPetUpdate(); 
      onClose();
    } catch (err) {
      toast({ title: err.message || "Error al guardar", status: "error" });
    } finally {
      setFormLoading(false);
    }
  };

  if (!user || user.role !== "admin") {
    return <Alert status="error" mt={10}><AlertIcon />Acceso solo para administradores.</Alert>;
  }

  const sortedUsers = [
    ...users.filter(u => u.role === "admin"),
    ...users.filter(u => u.role !== "admin").sort((a, b) => a.name.localeCompare(b.name))
  ];
  const filteredUsers = sortedUsers.filter(u => !filterName || u.name.toLowerCase().includes(filterName.toLowerCase()));
  const userCount = users.filter(u => u.role !== "admin").length;

  return (
    <Box w="100vw" minH="100vh" mt={0} px={{ base: 1, sm: 2, md: 4, lg: 8 }} py={0} bg="white" display="flex" flexDirection="column" alignItems="center" position="relative">
    <Box w="100%" maxW="1200px">
      <Box display="flex" alignItems="center" justifyContent="center" mb={{ base: 3, md: 4 }} px={{ base: 2, sm: 4, md: 8 }}>
        <Heading fontWeight="bold" fontSize={{ base: "2xl", sm: "3xl" }} textAlign="center">
          Gestión de Usuarios
          <Box as="span" fontWeight="normal" fontSize="sm" ml={2} color="gray.600">
            {userCount > 0 && `Usuarios: ${userCount}`}
          </Box>
        </Heading>
      </Box>
      <Box display="flex" gap={3} mb={0} px={{ base: 2, sm: 4, md: 8 }} justifyContent="center" alignItems="center" pb={{ base: 4, md: 6 }}>
        <Button colorScheme="teal" size={{ base: "xs", sm: "sm" }} onClick={handleCreate} borderRadius="md" minW={{ base: "140px", sm: "180px" }} fontSize={{ base: "sm", sm: "sm" }} h="32px">
          Registrar
        </Button>
        <Box minW="140px" maxW="180px" h="32px">
          <input
            type="text"
            placeholder="Buscar nombre"
            value={filterName}
            onChange={e => setFilterName(e.target.value)}
            style={{
              width: "100%",
              padding: "6px 8px",
              borderRadius: "8px",
              border: "1.2px solid #319795",
              fontSize: "15px",
              color: "#234E52",
              background: "#fff"
            }}
          />
        </Box>
      </Box>
        {loading ? (
          <Box display="flex" justifyContent="center" alignItems="center" minH="180px">
            <Spinner size="lg" />
          </Box>
        ) : (
          <Box overflowX="auto" px={{ base: 0, sm: 2, md: 4 }}>
            <Table variant="simple" size={{ base: "xs", sm: "sm", md: "md" }} minW={{ base: "400px", sm: "100%", md: "320px", lg: "400px" }} fontSize={{ base: "xs", sm: "sm", md: "md" }}>
              <Thead bg="gray.50">
                <Tr>
                  <Th fontWeight="bold" minW={{ base: "60px", sm: "80px" }} maxW="80px" w="1%" fontSize={{ base: "2xs", sm: "xs" }} px={{ base: 1, sm: 2 }}>Nombre</Th>
                  <Th fontWeight="bold" minW={{ base: "60px", sm: "80px" }} maxW="120px" w="1%" fontSize={{ base: "2xs", sm: "xs" }} px={{ base: 1, sm: 2 }}>Email</Th>
                  <Th fontWeight="bold" minW={{ base: "40px", sm: "60px" }} maxW="80px" w="1%" fontSize={{ base: "2xs", sm: "xs" }} px={{ base: 1, sm: 2 }}>Rol</Th>
                  <Th fontWeight="bold" minW={{ base: "40px", sm: "60px" }} maxW="60px" w="1%" fontSize={{ base: "2xs", sm: "xs" }} px={{ base: 1, sm: 2 }}>Acciones</Th>
                </Tr>
              </Thead>
              <Tbody>
                  {filteredUsers.length === 0 ? (
                    <Tr>
                      <Td colSpan={6} textAlign="center" py={8} color="gray.500" fontWeight="bold" fontSize="lg">
                        {filterName
                          ? "No hay usuarios con ese nombre actualmente."
                          : "No hay usuarios actualmente."}
                      </Td>
                    </Tr>
                  ) : (
                    filteredUsers.map(u => (
                      <Tr key={u._id} _hover={{ bg: "gray.50" }}>
                        <Td pl={{ base: 1, sm: 2 }} pr={1} maxW={{ base: "60px", sm: "80px" }} fontSize={{ base: "2xs", sm: "xs" }} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">{u.name}</Td>
                        <Td p={1} maxW={{ base: "60px", sm: "120px" }} fontSize={{ base: "2xs", sm: "xs" }} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">{u.email}</Td>
                        <Td p={1} maxW={{ base: "40px", sm: "80px" }} fontSize={{ base: "2xs", sm: "xs" }} whiteSpace="nowrap">{u.role === "admin" ? "Administrador" : "Usuario"}</Td>
                        <Td pl={1} pr={{ base: 1, sm: 2 }} maxW={{ base: "40px", sm: "60px" }} fontSize={{ base: "2xs", sm: "xs" }}>
                          <Box display={{ base: "flex", sm: "flex" }} flexDirection={{ base: "column", sm: "row" }} gap={1} justifyContent="center" alignItems="center">
                            <Button size={{ base: "2xs", sm: "xs" }} colorScheme="teal" borderRadius="md" onClick={() => handleEdit(u)} minW={{ base: "36px", sm: "48px" }} mb={{ base: 1, sm: 0 }} fontSize={{ base: "2xs", sm: "xs" }}>Editar</Button>
                            <Button size={{ base: "2xs", sm: "xs" }} colorScheme="red" borderRadius="md" onClick={() => handleDeleteClick(u._id)} minW={{ base: "36px", sm: "48px" }} fontSize={{ base: "2xs", sm: "xs" }}>Eliminar</Button>
                          </Box>
                        </Td>
                      </Tr>
                    ))
                  )}
              </Tbody>
            </Table>
          </Box>
        )}
      </Box>
      <Modal isOpen={isOpen} onClose={onClose} isCentered size="lg">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>{modalType === "create" ? "Registrar Usuario" : "Editar Usuario"}</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <UserForm initialData={selectedUser} onSubmit={handleFormSubmit} loading={formLoading} isEdit={modalType === "edit"} onCancel={onClose} />
          </ModalBody>
          <ModalFooter>
          </ModalFooter>
        </ModalContent>
      </Modal>
      <Modal isOpen={isDeleteOpen} onClose={onDeleteClose} isCentered>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>¿Seguro que deseas eliminar este usuario?</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Text>Esta acción no se puede deshacer.</Text>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} bg="#edfffd" color="#466e6c" border="2px solid #466e6c" _hover={{ bg: '#d6f7f4' }} onClick={onDeleteClose}>Cancelar</Button>
            <Button colorScheme="red" onClick={handleDeleteConfirm}>Aceptar</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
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
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      />
    </Box>
  );
};

export default AdminUsers;
