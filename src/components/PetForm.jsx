import React, { useState, useEffect } from "react";
import ReactSelect from "react-select";
import { Global } from '@emotion/react';
import { Box, Button, FormControl, FormLabel, Input, Image, VStack } from "@chakra-ui/react";
import { useColorMode } from "@chakra-ui/react";
import { isNameCapitalized } from "../utils/nameHelpers";
import { toGenderEs } from "../utils/genderHelpers";

const PetForm = ({ initialData, onSubmit, loading, onCancel }) => {
  const [error, setError] = useState("");
  const { colorMode } = useColorMode();
  const safeData = initialData || {};
  
  const [name, setName] = useState(safeData.name || "");
  const [species, setSpecies] = useState(safeData.species ? (safeData.species === "cat" ? "Gato" : safeData.species === "dog" ? "Perro" : safeData.species) : "");
  const [age, setAge] = useState(safeData.age || "");
  const [gender, setGender] = useState(safeData.gender ? toGenderEs(safeData.gender.toLowerCase()) : "");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(safeData.image?.url || null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const d = initialData || {};
    setName(d.name || "");
    setSpecies(d.species ? (d.species === "cat" ? "Gato" : d.species === "dog" ? "Perro" : d.species) : "");
    setAge(d.age || "");
    setPreview(d.image?.url || null);
    setGender(d.gender ? toGenderEs(d.gender.toLowerCase()) : "");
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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSubmitting || loading) return;
    if (!name.trim() || !species.trim() || !age) {
      setError("Debes completar todos los campos obligatorios.");
      return;
    }
    if (!isNameCapitalized(name)) {
  setError("El nombre debe iniciar con mayúscula. Ej: 'Bella', 'Juan Pérez'.");
      return;
    }
  setIsSubmitting(true);
  const formData = new FormData();
  formData.append("name", name);
  
  const speciesEn = species.toLowerCase() === "gato" ? "cat" : species.toLowerCase() === "perro" ? "dog" : species;
  formData.append("species", speciesEn);
  formData.append("age", age);
  
  const genderEn = gender.toLowerCase() === "hembra" ? "female" : gender.toLowerCase() === "macho" ? "male" : gender;
  formData.append("gender", genderEn);
  if (image) formData.append("image", image);
  Promise.resolve(onSubmit(formData)).finally(() => setIsSubmitting(false));
  };

  return (
    <Box as="form" onSubmit={handleSubmit} w="100%" maxW={{ base: "100vw", sm: "400px", md: "500px" }} bg={colorMode === "light" ? "white" : "gray.800"} borderRadius="xl" boxShadow={colorMode === "light" ? "md" : "dark-lg"} p={{ base: 2, sm: 4, md: 6 }} mt={0} mb={2} overflowX="auto">
      <style>{`
        select, option {
          background: #fff !important;
          color: #234E52 !important;
        }
        select:focus option {
          background: #fff !important;
        }
        @media screen and (-webkit-min-device-pixel-ratio:0) {
          select, option {
            background-color: #fff !important;
            color: #234E52 !important;
          }
        }
        @-moz-document url-prefix() {
          select, option {
            background-color: #fff !important;
            color: #234E52 !important;
          }
        }
      `}</style>
      <Global styles={`select, option { background: #fff !important; color: #234E52 !important; }`} />
      {error && <Box color="red.500" fontWeight="bold" mb={2}>{error}</Box>}
      <VStack spacing={{ base: 2, sm: 3, md: 4 }} align="stretch">
        <FormControl isRequired>
          <FormLabel>Nombre</FormLabel>
          <Input value={name} onChange={e => setName(e.target.value)} />
        </FormControl>
        <FormControl isRequired>
          <FormLabel>Especie</FormLabel>
          <ReactSelect
            options={[
              { value: "Perro", label: "Perro" },
              { value: "Gato", label: "Gato" }
            ]}
            value={species ? { value: species, label: species } : null}
            onChange={opt => setSpecies(opt.value)}
            placeholder="Selecciona especie"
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
        <FormControl isRequired>
          <FormLabel>Edad</FormLabel>
          <Input type="number" min={0} value={age} onChange={e => setAge(e.target.value)} placeholder="años" />
        </FormControl>
        <FormControl isRequired>
          <FormLabel>Sexo</FormLabel>
          <ReactSelect
            options={[
              { value: "macho", label: "Macho" },
              { value: "hembra", label: "Hembra" }
            ]}
            value={gender ? { value: gender, label: gender.charAt(0).toUpperCase() + gender.slice(1) } : null}
            onChange={opt => setGender(opt.value)}
            placeholder="Selecciona sexo"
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
          <Button colorScheme="teal" type="submit" isLoading={loading || isSubmitting} flex={1} minW={0} mb={{ base: 2, sm: 0 }}>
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

export default PetForm;