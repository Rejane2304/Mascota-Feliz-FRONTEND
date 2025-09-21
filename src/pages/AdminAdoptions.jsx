import { toPetStatusEs, toAdoptionStatusEs } from "../utils/statusHelpers";
import { desadoptarAdoption } from "../services/api";
import { useEffect, useState, useCallback } from "react";
import usePetUpdate from "../context/usePetUpdate.js";
import { Box, Heading, Table, Thead, Tbody, Tr, Th, Td, Spinner, Button, Text, useToast, Input, Flex, Modal, ModalOverlay, ModalContent, ModalHeader, ModalBody, ModalFooter, ModalCloseButton, IconButton } from "@chakra-ui/react";
import { ArrowUpIcon } from "@chakra-ui/icons";
import ReactSelect from "react-select";
import { useAuth } from "../hooks/useAuth";

const AdminAdoptions = () => {
  const [filterUser, setFilterUser] = useState("");
  const [filterPet, setFilterPet] = useState("");
  const { triggerPetUpdate, petUpdateFlag } = usePetUpdate();
  const toast = useToast();
  const [adoptions, setAdoptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const statusOptions = [
    { value: "all", label: "Todas" },
    { value: "pendiente", label: "Pendientes" },
    { value: "aprobada", label: "Aprobadas" },
    { value: "rechazada", label: "Rechazadas" },
  ];
  const [filter, setFilter] = useState("all");
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedAdoption, setSelectedAdoption] = useState(null);
  const { user } = useAuth();

  const fetchAdoptions = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:3000/api/adoptions", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setAdoptions(data);
    } catch (err) {
      toast({ title: err.message || "Error al cargar adopciones", status: "error" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchAdoptions();
  }, [fetchAdoptions, petUpdateFlag]);

  const handleReject = async (adoptionId) => {
    setActionLoading(adoptionId);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:3000/api/adoptions/${adoptionId}/reject`, {
        method: "PUT",
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      toast({ title: data.message || "Solicitud rechazada", status: "info" });
      triggerPetUpdate();
      setEditModalOpen(false);
      setSelectedAdoption(null);
    } catch (err) {
      toast({ title: err.message || "Error al rechazar", status: "error" });
    } finally {
      setActionLoading(null);
    }
  };

  const [showUnadoptModal, setShowUnadoptModal] = useState(false);
  const [adoptionToUnadopt, setAdoptionToUnadopt] = useState(null);

  const openUnadoptModal = (adoptionId) => {
    setAdoptionToUnadopt(adoptionId);
    setShowUnadoptModal(true);
  };

  const handleUnadoptConfirm = async () => {
    if (!adoptionToUnadopt) return;
    setActionLoading(adoptionToUnadopt);
    try {
      const token = localStorage.getItem("token");
      const data = await desadoptarAdoption(adoptionToUnadopt, token);
      toast({ title: data.message || "Mascota desadoptada", status: "warning" });
      triggerPetUpdate();
      fetchAdoptions(); 
      setEditModalOpen(false);
      setSelectedAdoption(null);
      setShowUnadoptModal(false);
      setAdoptionToUnadopt(null);
    } catch (err) {
      toast({ title: err?.message || "Error al desadoptar", status: "error" });
    } finally {
      setActionLoading(null);
    }
  };

  const estadoMascotaSimple = (estadoMascota) => toPetStatusEs(estadoMascota);
  const estadoSolicitudSimple = (estado) => estado;
  const filteredAdoptions = adoptions.filter(a => {
  const userMatch = !filterUser || (a.user?.name?.toLowerCase().includes(filterUser.toLowerCase()));
  const petMatch = !filterPet || (a.pet?.name?.toLowerCase().includes(filterPet.toLowerCase()));
  const statusEs = a.status ? toAdoptionStatusEs(a.status) : "pendiente";
  const statusMatch = filter === "all" || statusEs === filter;
  return userMatch && petMatch && statusMatch;
  });

  const openEditModal = (adoption) => {
    setSelectedAdoption(adoption);
    setEditModalOpen(true);
  };

  const closeEditModal = () => {
    setEditModalOpen(false);
    setSelectedAdoption(null);
  };

  const handleApprove = async (adoptionId) => {
    setActionLoading(adoptionId);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:3000/api/adoptions/${adoptionId}/approve`, {
        method: "PUT",
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      toast({ title: data.message || "Solicitud aprobada", status: "success" });
      triggerPetUpdate();
      setEditModalOpen(false);
      setSelectedAdoption(null);
    } catch (err) {
      toast({ title: err.message || "Error al aprobar", status: "error" });
    } finally {
      setActionLoading(null);
    }
  };

  if (!user || user.role !== "admin") return <Text color="red.500">Acceso solo para administradores.</Text>;
  if (loading) return <Spinner size="lg" />;

  return (
    <Box w="100vw" minH="calc(100vh - 80px - 56px)" bg="white" px={0} py={0} m={0} display="flex" alignItems="flex-start" justifyContent="center" position="relative">
      <Box
        w="100%"
        maxW={{ base: "100vw", sm: "95vw", md: "90vw", lg: "1200px" }}
        p={{ base: 1, sm: 2, md: 4, lg: 8 }}
        borderWidth={1}
        borderRadius="lg"
        boxShadow="md"
        bg="white"
        mt={0}
        mb={2}
        overflowX="auto"
        position="relative"
      >
  <Heading mb={{ base: 3, sm: 4 }} fontSize={{ base: "2xl", sm: "3xl" }} textAlign="center">
    Gestión de Adopciones <Box as="span" fontWeight="normal" fontSize="md" ml={2} color="gray.600">Adopciones: {filteredAdoptions.length}</Box>
  </Heading>
  <Flex mb={6} gap={4} flexWrap="wrap" align="center" justify="center">
    <Box minW="140px" maxW="180px">
      <Input
        placeholder="Buscar usuario"
        value={filterUser}
        onChange={e => setFilterUser(e.target.value)}
        fontSize={14}
        borderRadius="8px"
        border="1.2px solid #319795"
        height="32px"
        bg="#fff"
        color="#234E52"
      />
    </Box>
    <Box minW="140px" maxW="180px">
      <Input
        placeholder="Buscar mascota"
        value={filterPet}
        onChange={e => setFilterPet(e.target.value)}
        fontSize={14}
        borderRadius="8px"
        border="1.2px solid #319795"
        height="32px"
        bg="#fff"
        color="#234E52"
      />
    </Box>
          <Box minW="140px" maxW="180px">
            <ReactSelect
              options={statusOptions}
              isClearable={false}
              placeholder="Filtrar por estado"
              value={statusOptions.find(opt => opt.value === filter) || statusOptions[0]}
              onChange={opt => setFilter(opt.value)}
              styles={{
                control: (base, state) => ({
                  ...base,
                  background: "#fff",
                  borderColor: state.isFocused ? "#319795" : "#319795",
                  boxShadow: state.isFocused ? "0 0 0 1px #319795" : undefined,
                  color: "#234E52",
                  minHeight: 26,
                  fontSize: 14,
                  padding: "0 4px"
                }),
                menu: (base) => ({
                  ...base,
                  background: "#fff",
                  color: "#234E52",
                  zIndex: 10,
                  fontSize: 14,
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
                  fontSize: 14,
                  padding: "6px 10px"
                }),
                singleValue: (base) => ({
                  ...base,
                  color: "#234E52",
                  fontSize: 14,
                }),
                placeholder: (base) => ({
                  ...base,
                  color: "#A0AEC0",
                  fontSize: 14,
                }),
              }}
            />
          </Box>
        </Flex>
        {filteredAdoptions.length === 0 ? (
          <Text py={{ base: 16, sm: 24, md: 32 }} fontSize={{ base: 'lg', sm: 'xl' }} color="gray.500" textAlign="center">
            {filterUser && filterPet && filter !== "all"
              ? "No hay solicitudes para ese usuario, mascota y estado actualmente."
              : filterUser && filterPet
              ? "No hay solicitudes para ese usuario y mascota actualmente."
              : filterUser && filter !== "all"
              ? "No hay solicitudes para ese usuario y estado actualmente."
              : filterPet && filter !== "all"
              ? "No hay solicitudes para esa mascota y estado actualmente."
              : filterUser
              ? "No hay solicitudes para ese usuario actualmente."
              : filterPet
              ? "No hay solicitudes para esa mascota actualmente."
              : filter !== "all"
              ? "No hay solicitudes con ese estado actualmente."
              : "No hay solicitudes de adopción actualmente."}
          </Text>
        ) : (
          <Box overflowX="auto" w="100%" maxW="100vw">
            <Table
              variant="simple"
              size={{ base: "xs", sm: "sm", md: "sm" }}
              width="100%"
              fontSize={{ base: "xs", sm: "sm", md: "sm" }}
              style={{ tableLayout: "auto" }}
            >
              <Thead>
                <Tr>
                  <Th fontWeight="bold" px={3} fontSize={{ base: "xs", sm: "sm" }} minW="120px">Adoptante</Th>
                  <Th fontWeight="bold" px={3} fontSize={{ base: "xs", sm: "sm" }} minW="120px">Adoptado</Th>
                  <Th fontWeight="bold" px={3} fontSize={{ base: "xs", sm: "sm" }} minW="100px">Especie</Th>
                  <Th fontWeight="bold" px={3} fontSize={{ base: "xs", sm: "sm" }} minW="100px">Estado Mascota</Th>
                  <Th fontWeight="bold" px={3} fontSize={{ base: "xs", sm: "sm" }} minW="100px">Estado Solicitud</Th>
                  <Th fontWeight="bold" px={3} fontSize={{ base: "xs", sm: "sm" }} minW="140px">Acciones</Th>
                </Tr>
              </Thead>
              <Tbody>
                {filteredAdoptions.map(adoption => {
                  const estadoSolicitudRaw = estadoSolicitudSimple(adoption.status).toLowerCase();
                  return (
                    <Tr key={adoption._id}>
                      <Td px={3} fontSize={{ base: "2xs", sm: "xs" }} minW="120px" whiteSpace="normal" overflow="visible" textOverflow="unset">{adoption.adoptanteNombre || adoption.user?.name}</Td>
                      <Td px={3} fontSize={{ base: "2xs", sm: "xs" }} minW="120px" whiteSpace="normal" overflow="visible" textOverflow="unset">{adoption.adoptadoNombre || adoption.pet?.name}</Td>
                      <Td px={3} fontSize={{ base: "2xs", sm: "xs" }} minW="100px" textTransform="capitalize" whiteSpace="normal" overflow="visible" textOverflow="unset">{adoption.pet?.species === "dog" ? "Perro" : adoption.pet?.species === "cat" ? "Gato" : adoption.pet?.species}</Td>
                      <Td px={3} fontSize={{ base: "2xs", sm: "xs" }} minW="100px" whiteSpace="normal" overflow="visible" textOverflow="unset">
                        <span style={{color: '#319795', fontWeight: 600, fontSize: '0.75rem'}}>
                          {estadoMascotaSimple(adoption.pet?.adoptionStatus).toLowerCase()}
                        </span>
                      </Td>
                      <Td px={3} fontSize={{ base: "2xs", sm: "xs" }} minW="100px" whiteSpace="normal" overflow="visible" textOverflow="unset">
                        <span style={{color: '#319795', fontWeight: 600, fontSize: '0.75rem'}}>
                          {estadoSolicitudRaw}
                        </span>
                      </Td>
                      <Td px={3} fontSize={{ base: "2xs", sm: "xs" }} minW="140px">
                        <Box display="flex" flexDirection="row" gap={1} alignItems="center" justifyContent="flex-start">
                          {user?.role === "admin" && (
                            <Button
                              colorScheme="teal"
                              size={{ base: "2xs", sm: "xs" }}
                              bg="teal.600"
                              color="white"
                              _hover={{ bg: "teal.400" }}
                              variant="solid"
                              onClick={() => openEditModal(adoption)}
                              minW={{ base: "36px", sm: "48px" }}
                              fontSize={{ base: "2xs", sm: "xs" }}
                            >
                              Editar
                            </Button>
                          )}
                        </Box>
                      </Td>
                    </Tr>
                  );
                })}
              </Tbody>
            </Table>
            <Modal isOpen={showUnadoptModal} onClose={() => { setShowUnadoptModal(false); setAdoptionToUnadopt(null); }} isCentered size="lg">
              <ModalOverlay bg="transparent" />
              <ModalContent maxW="500px" borderRadius="lg" boxShadow="lg">
                <ModalHeader color="orange.600">¿Desadoptar mascota?</ModalHeader>
                <ModalCloseButton />
                <ModalBody>
                  <Text mb={2} color="gray.700">
                    Esta acción <b>cancelará la solicitud de adopción</b> y la mascota volverá a estar disponible para otros usuarios.<br /><br />¿Estás seguro que deseas continuar?
                  </Text>
                </ModalBody>
                <ModalFooter>
                  <Button variant="ghost" mr={3} bg="#edfffd" color="#466e6c" border="2px solid #466e6c" _hover={{ bg: '#d6f7f4' }} onClick={() => { setShowUnadoptModal(false); setAdoptionToUnadopt(null); }}>Cancelar</Button>
                  <Button colorScheme="orange" onClick={handleUnadoptConfirm} isLoading={actionLoading === adoptionToUnadopt}>
                    Sí, desadoptar
                  </Button>
                </ModalFooter>
              </ModalContent>
            </Modal>
          </Box>
        )}
        <Modal isOpen={editModalOpen} onClose={closeEditModal} isCentered size="lg">
          <ModalOverlay />
          <ModalContent>
            <ModalHeader>Editar Solicitud de Adopción</ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              {selectedAdoption && (() => {
                const estadoSolicitudRaw = estadoSolicitudSimple(selectedAdoption.status).toLowerCase();
                const estadoMascotaRaw = estadoMascotaSimple(selectedAdoption.pet?.adoptionStatus).toLowerCase();
                const esAprobada = estadoSolicitudRaw === "aprobada" || estadoSolicitudRaw === "aprobado";
                const esRechazada = estadoSolicitudRaw === "rechazada" || estadoSolicitudRaw === "rechazado";
                const esAdoptado = estadoMascotaRaw === "adoptado";
                return (
                  <Box>
                    <Text mb={2}><b>Adoptante:</b> {selectedAdoption.adoptanteNombre || selectedAdoption.user?.name}</Text>
                    <Text mb={2}><b>Adoptado:</b> {selectedAdoption.adoptadoNombre || selectedAdoption.pet?.name} ({selectedAdoption.pet?.species === "dog" ? "Perro" : selectedAdoption.pet?.species === "cat" ? "Gato" : selectedAdoption.pet?.species})</Text>
                    <Text mb={2}><b>Estado Mascota:</b> {estadoMascotaSimple(selectedAdoption.pet?.adoptionStatus)}</Text>
                    <Text mb={2}><b>Estado Solicitud:</b> {estadoSolicitudSimple(selectedAdoption.status)}</Text>
                    <Flex gap={2} mt={4} flexWrap="wrap">
                      {user?.role === "admin" && (
                        <>
                          {(estadoSolicitudRaw === "pendiente") && (
                            <>
                              <Button colorScheme="teal" isLoading={actionLoading === selectedAdoption._id} onClick={() => handleApprove(selectedAdoption._id)}>
                                Aprobar
                              </Button>
                              <Button colorScheme="red" variant="outline" isLoading={actionLoading === selectedAdoption._id} onClick={() => handleReject(selectedAdoption._id)}>
                                Rechazar
                              </Button>
                            </>
                          )}
                          {(esAprobada || esRechazada) && (
                            <Button colorScheme="blue" variant="solid" isLoading={actionLoading === selectedAdoption._id} onClick={async () => {
                              setActionLoading(selectedAdoption._id);
                              try {
                                const token = localStorage.getItem("token");
                                const res = await fetch(`http://localhost:3000/api/adoptions/${selectedAdoption._id}/revert`, {
                                  method: "PUT",
                                  headers: { "Authorization": `Bearer ${token}` }
                                });
                                const data = await res.json();
                                if (!res.ok) {
                                  toast({ title: data.message || "Error al revertir solicitud", status: "error" });
                                } else {
                                  toast({ title: data.message || "Solicitud revertida", status: "info" });
                                  triggerPetUpdate();
                                }
                              } catch (err) {
                                toast({ title: err.message || "Error al revertir solicitud", status: "error" });
                              } finally {
                                setActionLoading(null);
                              }
                            }}>
                              Revertir
                            </Button>
                          )}
                          {esAprobada && esAdoptado && (
                            <Button colorScheme="orange" variant="solid" isLoading={actionLoading === selectedAdoption._id} onClick={async () => {
                              setActionLoading(selectedAdoption._id);
                              try {
                                const token = localStorage.getItem("token");
                                const data = await desadoptarAdoption(selectedAdoption._id, token);
                                toast({ title: data.message || "Mascota desadoptada", status: "info" });
                                triggerPetUpdate();
                                closeEditModal();
                              } catch (err) {
                                toast({ title: err?.message || "Error al desadoptar", status: "error" });
                              } finally {
                                setActionLoading(null);
                              }
                            }}>
                              Desadoptar
                            </Button>
                          )}
                        </>
                      )}
                      {user?.role !== "admin" && esAdoptado && (user?._id === selectedAdoption.user?._id) && (
                        <Button colorScheme="orange" variant="solid" isLoading={actionLoading === selectedAdoption._id} onClick={() => openUnadoptModal(selectedAdoption._id)}>
                          Desadoptar
                        </Button>
                      )}
                    </Flex>
                  </Box>
                );
              })()}
            </ModalBody>
            <ModalFooter>
              <Button onClick={closeEditModal} variant="ghost" bg="#edfffd" color="#466e6c" border="2px solid #466e6c" _hover={{ bg: '#d6f7f4' }}>Cerrar</Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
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
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      />
    </Box>
  );
};

export default AdminAdoptions;