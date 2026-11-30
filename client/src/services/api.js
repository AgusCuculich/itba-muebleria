const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Construye un Error a partir de la respuesta del servidor
const buildError = async (response, fallbackMessage) => {
  const data = await response.json().catch(() => ({}));
  return new Error(data.message || fallbackMessage);
};

// ---------- AUTH ----------

export async function registerUser(userData) {
  const response = await fetch(`${API_URL}/auth/registro`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(userData),
  });

  if (!response.ok) {
    throw await buildError(response, "Error al crear usuario");
  }

  return response.json();
}

export async function loginUser(credentials) {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });

  if (!response.ok) {
    throw await buildError(response, "Error al iniciar sesión");
  }

  return response.json();
}

export const fetchPerfil = async (authHeaders = {}, { signal } = {}) => {
  const response = await fetch(`${API_URL}/auth/perfil`, {
    headers: { ...authHeaders },
    signal,
  });

  if (!response.ok) {
    throw await buildError(response, `Error ${response.status} al obtener el perfil`);
  }

  const json = await response.json();
  return json.data;
};

// ---------- PRODUCTOS ----------

export const fetchProducts = async ({ signal } = {}) => {
  const response = await fetch(`${API_URL}/productos`, { signal });

  if (!response.ok) {
    throw new Error(`Error ${response.status} al obtener productos`);
  }

  const json = await response.json();
  return json.data;
};

export const fetchProductById = async (id, { signal } = {}) => {
  const response = await fetch(`${API_URL}/productos/${id}`, { signal });

  if (!response.ok) {
    throw new Error(`Error ${response.status} al obtener el producto`);
  }

  const json = await response.json();
  return json.data;
};

export const createProduct = async (producto, authHeaders = {}) => {
  const response = await fetch(`${API_URL}/productos`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders,
    },
    body: JSON.stringify(producto),
  });

  if (!response.ok) {
    throw await buildError(response, `Error ${response.status} al crear producto`);
  }

  return await response.json();
};

// ---------- PEDIDOS ----------

export const createOrder = async (orderData, authHeaders = {}) => {
  const response = await fetch(`${API_URL}/pedidos`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders,
    },
    body: JSON.stringify(orderData),
  });

  if (!response.ok) {
    throw await buildError(response, `Error ${response.status} al registrar el pedido`);
  }

  return await response.json();
};

export const fetchMyOrders = async (authHeaders = {}, { signal } = {}) => {
  const response = await fetch(`${API_URL}/pedidos/mis-pedidos`, {
    headers: { ...authHeaders },
    signal,
  });

  if (!response.ok) {
    throw await buildError(response, `Error ${response.status} al obtener tus pedidos`);
  }

  const json = await response.json();
  return json.data;
};