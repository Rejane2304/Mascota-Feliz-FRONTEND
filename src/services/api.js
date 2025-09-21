import { toPetStatusEs, toAdoptionStatusEs } from "../utils/statusHelpers";

const BASE_URL = 'http://localhost:3000';

export async function fetchUsers() {
  const token = localStorage.getItem('token');
  const res = await fetch(`${BASE_URL}/api/users`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const result = await res.json();
  return { status: res.status, data: Array.isArray(result) ? result : [] };
}

export async function fetchUserByEmail(email) {
  const token = localStorage.getItem('token');
  const res = await fetch(`${BASE_URL}/api/users?email=${encodeURIComponent(email)}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const result = await res.json();
  return { status: res.status, data: result };
}

export async function registerUser(formData, token) {
  const res = await fetch(`${BASE_URL}/api/users/register`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData
  });
  const result = await res.json();
  return { status: res.status, data: result };
}

export async function requestRegister(formData) {
  const res = await fetch(`${BASE_URL}/api/users/register`, {
    method: 'POST',
    body: formData
  });
  const result = await res.json();
  return { status: res.status, data: result };
}

export async function updateUser(id, formData, token) {
  const res = await fetch(`${BASE_URL}/api/users/${id}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
    body: formData
  });
  const result = await res.json();
  return { status: res.status, data: result };
}

export async function deleteUser(id, token) {
  const res = await fetch(`${BASE_URL}/api/users/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` }
  });
  const result = await res.json();
  return { status: res.status, data: result };
}

export async function fetchPets(filters = {}) {
  const params = new URLSearchParams();
  if (filters.species) params.append('species', filters.species);
  if (filters.status) params.append('adoptionStatus', filters.status);
  
  const res = await fetch(`${BASE_URL}/api/pets?${params.toString()}`);
  const result = await res.json();
  
  if (Array.isArray(result)) {
    result.forEach(pet => {
      if (pet.adoptionStatus) {
        pet.adoptionStatus = toPetStatusEs(pet.adoptionStatus);
      }
    });
  }
  
  return { status: res.status, data: result };
}

export async function fetchPetDetail(id) {
  const res = await fetch(`${BASE_URL}/api/pets/${id}`);
  const result = await res.json();
  if (result && result.adoptionStatus) {
    result.adoptionStatus = toPetStatusEs(result.adoptionStatus);
  }
  return { status: res.status, data: result };
}

export async function deletePet(id, token) {
  const res = await fetch(`${BASE_URL}/api/pets/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` }
  });
  const result = await res.json();
  return { status: res.status, data: result };
}

export async function requestAdoption(data) {
  const token = localStorage.getItem("token");
  const payload = { ...data };
  if (payload.status) {
    payload.status = toAdoptionStatusEs(payload.status);
  }
  const res = await fetch(`${BASE_URL}/api/adoptions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : undefined
    },
    body: JSON.stringify(payload)
  });
  const result = await res.json();
  if (result && result.status) {
    result.status = toAdoptionStatusEs(result.status);
  }
  return { status: res.status, data: result };
}

export async function desadoptarAdoption(id, token) {
  const res = await fetch(`${BASE_URL}/api/adoptions/${id}/desadoptar`, {
    method: 'PUT',
    headers: {
      'Authorization': token ? `Bearer ${token}` : undefined
    }
  });
  const result = await res.json();
  return result;
}

export async function updateProfile(data) {
  const token = localStorage.getItem("token");
  let options = {
    method: 'PUT',
    headers: {
      'Authorization': token ? `Bearer ${token}` : undefined
    },
    body: data
  };
  if (!(data instanceof FormData)) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(data);
  }
  const res = await fetch(`${BASE_URL}/api/users/me`, options);
  const result = await res.json();
  return { status: res.status, data: result };
}

export async function deleteProfile(token, userId) {
  if (!userId) throw new Error("No se encontró el ID de usuario");
  const res = await fetch(`${BASE_URL}/api/users/${userId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': token ? `Bearer ${token}` : undefined
    }
  });
  const result = await res.json();
  return { status: res.status, data: result };
}

