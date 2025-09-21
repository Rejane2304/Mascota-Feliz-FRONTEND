export function isNameCapitalized(name) {
  if (!name || typeof name !== "string") return false;
  return name.trim().split(/\s+/).every(word => /^[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+$/.test(word));
}
