export const genderEnToEs = {
  "male": "Macho",
  "female": "Hembra"
};

export const genderEsToEn = {
  "macho": "male",
  "hembra": "female"
};

export function toGenderEs(gender) {
  return genderEnToEs[gender] || gender;
}

export function toGenderEn(gender) {
  return genderEsToEn[gender] || gender;
}
