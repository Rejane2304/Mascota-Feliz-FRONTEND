import React, { useEffect, useState } from "react";
import { 
  Box, 
  Heading, 
  Text, 
  Spinner, 
  Alert, 
  AlertIcon, 
  Image, 
  Table, 
  Thead, 
  Tbody, 
  Tr, 
  Th, 
  Td, 
  Button, 
  useToast, 
  FormControl, 
  FormLabel, 
  Input, 
  Modal, 
  ModalOverlay, 
  ModalContent, 
  ModalHeader, 
  ModalBody, 
  ModalFooter, 
  ModalCloseButton, 
  IconButton 
} from "@chakra-ui/react";
import { ArrowUpIcon, CloseIcon } from "@chakra-ui/icons";
import { useAuth } from "../hooks/useAuth";
import { updateProfile, deleteProfile, desadoptarAdoption } from "../services/api";
import { toPetStatusEs, toAdoptionStatusEs } from "../utils/statusHelpers";
import usePetUpdate from "../context/usePetUpdate";
import logoImg from "../assets/logo.png";

const Profile = () => {
  const { user, loading } = useAuth();
  const toast = useToast();
  const [adoptions, setAdoptions] = useState([]);
  const [adoptionsLoading, setAdoptionsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editData, setEditData] = useState({ name: user?.name || "", email: user?.email || "", password: "" });
  const [editImage, setEditImage] = useState(null);
  const [editPreview, setEditPreview] = useState(user?.image?.url || null);
  const [editLoading, setEditLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showUnadoptModal, setShowUnadoptModal] = useState(false);
  const [selectedAdoptionId, setSelectedAdoptionId] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const { petUpdateFlag, triggerPetUpdate } = usePetUpdate();

  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const fetchAdoptions = React.useCallback(async () => {
    setAdoptionsLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:3000/api/adoptions/mine", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      const updated = data.map(adoption => ({
        ...adoption,
        pet: {
          ...adoption.pet,
          adoptionStatus: toPetStatusEs(adoption.pet?.adoptionStatus)
        },
        solicitudStatus: toAdoptionStatusEs(adoption.status)
      }));
      setAdoptions(updated);
    } catch (err) {
      toast({ title: err.message || "Error al cargar adopciones", status: "error" });
    } finally {
      setAdoptionsLoading(false);
    }
  }, [toast]);

  const handleEditChange = e => {
    setEditData({ ...editData, [e.target.name]: e.target.value });
  };
  
  const handleEditImageChange = e => {
    const file = e.target.files[0];
    setEditImage(file);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setEditPreview(reader.result);
      reader.readAsDataURL(file);
    } else {
      setEditPreview(user?.image?.url || null);
    }
  };

  const handleUpdate = async e => {
    e.preventDefault();
    setEditLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", editData.name);
      formData.append("email", editData.email);
      if (editData.password) formData.append("password", editData.password);
      if (editImage) formData.append("image", editImage);
      const res = await updateProfile(formData, localStorage.getItem("token"));
      toast({ title: "Perfil actualizado", status: "success" });
      if (res && res.data) {
        window.dispatchEvent(new CustomEvent("userUpdated", { detail: { ...res.data, token: localStorage.getItem("token") } }));
      }
      setEditMode(false);
    } catch {
      toast({ title: "No se pudo actualizar el perfil", status: "error" });
    } finally {
      setEditLoading(false);
    }
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      const token = localStorage.getItem("token");
      const resAdoptions = await fetch("http://localhost:3000/api/adoptions/mine", { headers: { Authorization: `Bearer ${token}` } });
      const adoptionsData = await resAdoptions.json();
      for (const adoption of adoptionsData) {
        const isAprobada = adoption.status === "aprobado" || adoption.status === "approved";
        const isAdoptada = adoption.pet?.adoptionStatus === "adoptado" || adoption.pet?.adoptionStatus === "adopted";
        if (isAprobada && isAdoptada) {
          await fetch(`http://localhost:3000/api/pets/${adoption.pet._id}/desadoptar`, {
            method: "PUT",
            headers: { Authorization: `Bearer ${token}` }
          });
          await fetch(`http://localhost:3000/api/adoptions/${adoption._id}/desadoptar`, {
            method: "PUT",
            headers: { Authorization: `Bearer ${token}` }
          });
        }
      }

      const userId = user?._id || user?.id;
      const resDelete = await deleteProfile(token, userId);
      if (resDelete.status === 200 || resDelete.status === 204) {
        toast({ title: "Cuenta eliminada correctamente", status: "info" });
        localStorage.removeItem("token");
        setAdoptions([]);
        triggerPetUpdate();
        window.dispatchEvent(new CustomEvent("userDeleted"));
        window.location.replace("/");
        return;
      } else {
        const errorMsg = resDelete.data?.message || "No se pudo eliminar la cuenta";
        toast({ title: errorMsg, status: "error" });
      }
    } catch (err) {
      toast({ title: err?.message || "No se pudo eliminar la cuenta", status: "error" });
    } finally {
      setDeleteLoading(false);
      setShowDeleteModal(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    fetchAdoptions();
  }, [user, toast, petUpdateFlag, fetchAdoptions]);

  const handleUnadopt = async (adoptionId) => {
    setActionLoading(adoptionId);
    try {
      const token = localStorage.getItem("token");
      const data = await desadoptarAdoption(adoptionId, token);
      toast({ title: data.message || "Mascota desadoptada", status: "info" });
      await fetchAdoptions();
    } catch (err) {
      toast({ title: err?.message || "Error al desadoptar", status: "error" });
    } finally {
      setActionLoading(null);
      setShowUnadoptModal(false);
      setSelectedAdoptionId(null);
    }
  };

  if (loading) return <Spinner size="xl" mt={10} />;
  if (!user) return <Alert status="warning" mt={10}><AlertIcon />Debes iniciar sesión.</Alert>;

  return (
    <Box w="100vw" minH="calc(100vh - 80px - 56px)" display="flex" alignItems="center" justifyContent="center" px={2} position="relative">
      <Box w={["100%", "90%", "80%", "700px"]} maxW="700px" p={[4, 8]} borderWidth={1} borderRadius="2xl" boxShadow="lg" bg="white" my={10} position="relative">
        <IconButton aria-label="Cerrar perfil" icon={<CloseIcon color="#2D3748" />} position="absolute" top={4} right={4} size="sm" bg="transparent" _hover={{ bg: "gray.100" }} onClick={() => window.location.href = "/"} />
        <Box display="flex" flexDirection="column" alignItems="center" gap={4} mb={4}>
          <Image
            src={user.image?.url || logoImg}
            alt="Foto de perfil"
            boxSize="110px"
            borderRadius="full"
            objectFit="cover"
            boxShadow="md"
          />
          <Heading fontSize="2xl" fontWeight="bold" mb={2} color="teal.700">{user.name}</Heading>
          <Text fontSize="md" color="gray.600" mb={1}><b>Correo electrónico:</b> {user.email}</Text>
          <Box display="flex" gap={2} justifyContent="center" mt={2} mb={2}>
            {!editMode ? (
              <>
                <Button colorScheme="teal" minW="140px" onClick={() => setEditMode(true)}>Editar perfil</Button>
                <Button colorScheme="red" minW="140px" onClick={() => setShowDeleteModal(true)} isLoading={deleteLoading}>Eliminar cuenta</Button>
              </>
            ) : null}
          </Box>
          
          {editMode && (
            <Box as="form" w="100%" onSubmit={handleUpdate} mt={2} mb={2}>
              <FormControl mb={2} isRequired>
                <FormLabel>Nombre</FormLabel>
                <Input name="name" value={editData.name} onChange={handleEditChange} />
              </FormControl>
              <FormControl mb={2} isRequired>
                <FormLabel>Email</FormLabel>
                <Input name="email" type="email" value={editData.email} onChange={handleEditChange} />
              </FormControl>
              <FormControl mb={2}>
                <FormLabel>Nueva contraseña</FormLabel>
                <Input name="password" type="password" value={editData.password} onChange={handleEditChange} placeholder="Dejar vacío para no cambiar" />
              </FormControl>
              <FormControl mb={2}>
                <FormLabel>Imagen de perfil</FormLabel>
                <Input type="file" accept="image/*" onChange={handleEditImageChange} />
                {editPreview && (
                  <Box mt={2} display="flex" justifyContent="center">
                  </Box>
                )}
              </FormControl>
              <Button colorScheme="teal" type="submit" isLoading={editLoading} minW="140px" mb={2}>Guardar cambios</Button>
            </Box>
          )}
        </Box>

        {user.role !== "admin" && (
          <>
            <Heading mb={4} size="md">Mis Adopciones</Heading>
            {adoptionsLoading ? (
              <Spinner size="md" />
            ) : adoptions.length === 0 ? (
              <Text>No tienes solicitudes de adopción.</Text>
            ) : (
              <Box overflowX="auto">
                <Table variant="simple" size="md" style={{ width: "100%", tableLayout: "auto" }}>
                  <Thead>
                    <Tr>
                      <Th>Mascota</Th>
                      <Th>Especie</Th>
                      <Th>Estado de la mascota</Th>
                      <Th>Estado de la solicitud</Th>
                      <Th>Acciones</Th>
                    </Tr>
                  </Thead>
                  <Tbody>
                    {adoptions.map(adoption => {
                      const isSolicitudAprobada = adoption.status === "approved" || adoption.solicitudStatus === "aprobada";
                      const isMascotaAdoptada = adoption.pet?.adoptionStatus === "adoptado";
                      const isOwner = user.role === "user" && adoption.user?._id === user._id;
                      const isAdmin = user.role === "admin";
                      return (
                        <Tr key={adoption._id}>
                          <Td>{adoption.pet?.name}</Td>
                          <Td>{adoption.pet?.species === "dog" ? "Perro" : adoption.pet?.species === "cat" ? "Gato" : adoption.pet?.species}</Td>
                          <Td>{adoption.pet?.adoptionStatus === "en proceso" ? "En proceso" : adoption.pet?.adoptionStatus === "adoptado" ? "Adoptado" : "Disponible"}</Td>
                          <Td>{isSolicitudAprobada ? "Aprobada" : adoption.solicitudStatus === "rechazado" ? "Rechazada" : "Pendiente"}</Td>
                          <Td>
                            <Button
                              colorScheme="teal"
                              size="sm"
                              variant="solid"
                              onClick={() => {
                                setSelectedAdoptionId(adoption._id);
                                setShowEditModal(true);
                              }}
                              minW="36px"
                              fontSize="sm"
                              isDisabled={!isMascotaAdoptada}
                            >
                              Editar
                            </Button>
                            {isSolicitudAprobada && isMascotaAdoptada && (isOwner || isAdmin) && (
                              <Button
                                colorScheme="orange"
                                size="sm"
                                isLoading={actionLoading === adoption._id}
                                onClick={async () => {
                                  setActionLoading(adoption._id);
                                  try {
                                    const token = localStorage.getItem("token");
                                    const data = await desadoptarAdoption(adoption._id, token);
                                    toast({ title: data.message || "Mascota desadoptada", status: "info" });
                                    await fetchAdoptions();
                                  } catch (err) {
                                    toast({ title: err?.message || "Error al desadoptar", status: "error" });
                                  } finally {
                                    setActionLoading(null);
                                  }
                                }}
                              >
                                Desadoptar
                              </Button>
                            )}
                          </Td>
                        </Tr>
                      );
                    })}
                  </Tbody>
                </Table>
              </Box>
            )}
          </>
        )}
      </Box>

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
        onClick={handleScrollTop}
      />

      <Modal isOpen={showDeleteModal} onClose={() => setShowDeleteModal(false)} isCentered>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader color="red.600">¿Eliminar cuenta?</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Text mb={2} color="gray.700">
              Esta acción eliminará <b>todos tus datos, tu imagen y todas tus solicitudes de adopción</b>.<br />Las mascotas asociadas volverán a estar disponibles.<br /><br />¿Estás seguro que deseas continuar?
            </Text>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} bg="#edfffd" color="#466e6c" border="2px solid #466e6c" _hover={{ bg: '#d6f7f4' }} onClick={() => setShowDeleteModal(false)}>
              Cancelar
            </Button>
            <Button colorScheme="red" onClick={handleDelete} isLoading={deleteLoading}>
              Sí, eliminar cuenta
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal isOpen={showEditModal} onClose={() => { setShowEditModal(false); setSelectedAdoptionId(null); }} isCentered>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader color="teal.600">Editar Solicitud de Adopción</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {selectedAdoptionId && (() => {
              const adoption = adoptions.find(a => a._id === selectedAdoptionId);
              if (!adoption) return null;
              const isSolicitudAprobada = adoption.status === "approved" || adoption.solicitudStatus === "aprobada";
              const isMascotaAdoptada = adoption.pet?.adoptionStatus === "adoptado";
              return (
                <Box>
                  <Text mb={2}><b>Mascota:</b> {adoption.pet?.name} ({adoption.pet?.species === "dog" ? "Perro" : adoption.pet?.species === "cat" ? "Gato" : adoption.pet?.species})</Text>
                  <Text mb={2}><b>Estado Mascota:</b> {adoption.pet?.adoptionStatus === "en proceso" ? "En proceso" : adoption.pet?.adoptionStatus === "adoptado" ? "Adoptado" : "Disponible"}</Text>
                  <Text mb={2}><b>Estado Solicitud:</b> {isSolicitudAprobada ? "Aprobada" : adoption.solicitudStatus === "rechazado" ? "Rechazada" : "Pendiente"}</Text>
                  {isSolicitudAprobada && isMascotaAdoptada && (
                    <Button colorScheme="orange" mt={2} isLoading={actionLoading === adoption._id} onClick={async () => {
                      setActionLoading(adoption._id);
                      try {
                        const token = localStorage.getItem("token");
                        const data = await desadoptarAdoption(adoption._id, token);
                        toast({ title: data.message || "Mascota desadoptada", status: "info" });
                        await fetchAdoptions();
                        setShowEditModal(false);
                        setSelectedAdoptionId(null);
                      } catch (err) {
                        toast({ title: err?.message || "Error al desadoptar", status: "error" });
                      } finally {
                        setActionLoading(null);
                      }
                    }}>
                      Desadoptar
                    </Button>
                  )}
                </Box>
              );
            })()}
          </ModalBody>
          <ModalFooter>
            <Button onClick={() => { setShowEditModal(false); setSelectedAdoptionId(null); }} variant="ghost" bg="#edfffd" color="#466e6c" border="2px solid #466e6c" _hover={{ bg: '#d6f7f4' }}>Cerrar</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal isOpen={showUnadoptModal} onClose={() => { setShowUnadoptModal(false); setSelectedAdoptionId(null); }} isCentered>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader color="orange.600">¿Desadoptar mascota?</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {selectedAdoptionId && (() => {
              const adoption = adoptions.find(a => a._id === selectedAdoptionId);
              if (!adoption) return null;
              const isSolicitudAprobada = adoption.status === "approved" || adoption.solicitudStatus === "aprobada";
              const isMascotaAdoptada = adoption.pet?.adoptionStatus === "adoptado";
              return (
                <Box>
                  <Text fontWeight="bold" mb={1}>Mascota: {adoption.pet?.name}</Text>
                  <Text mb={1}>Estado actual de la solicitud: <b>{adoption.solicitudStatus ? adoption.solicitudStatus.charAt(0).toUpperCase() + adoption.solicitudStatus.slice(1) : "Pendiente"}</b></Text>
                  <Text mb={1}>Estado actual de la mascota: <b>{isMascotaAdoptada ? "Adoptado" : adoption.pet?.adoptionStatus === "en proceso" ? "En proceso" : "Disponible"}</b></Text>
                  {!isSolicitudAprobada || !isMascotaAdoptada ? (
                    <Text mb={2} color="red.500">
                      Solo puedes desadoptar mascotas que ya han sido adoptadas y cuya solicitud esté aprobada.<br />
                      Si la solicitud está pendiente/rechazada o la mascota no está adoptada, no es posible cancelar la adopción.
                    </Text>
                  ) : (
                    <Text mb={2} color="gray.700">
                      Esta acción <b>cancelará la adopción</b> y la mascota volverá a estar disponible para otros usuarios.<br /><br />¿Estás seguro que deseas continuar?
                    </Text>
                  )}
                </Box>
              );
            })()}
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} bg="#edfffd" color="#466e6c" border="2px solid #466e6c" _hover={{ bg: '#d6f7f4' }} onClick={() => { setShowUnadoptModal(false); setSelectedAdoptionId(null); }}>
              Cancelar
            </Button>
            <Button
              colorScheme="orange"
              onClick={() => handleUnadopt(selectedAdoptionId)}
              isLoading={actionLoading === selectedAdoptionId}
              isDisabled={(() => {
                if (!selectedAdoptionId) return true;
                const adoption = adoptions.find(a => a._id === selectedAdoptionId);
                if (!adoption) return true;
                const isSolicitudAprobada = adoption.status === "approved" || adoption.solicitudStatus === "aprobada";
                const isMascotaAdoptada = adoption.pet?.adoptionStatus === "adoptado";
                return !(isSolicitudAprobada && isMascotaAdoptada);
              })()}
            >
              Sí, desadoptar
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default Profile;

