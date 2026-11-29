const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/productos';
const AUTH_URL = import.meta.env.VITE_AUTH_URL || 'http://localhost:3000/api/auth';

export async function registerUser(userData) {
  const response = await fetch(`${AUTH_URL}/registro`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(userData),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || "Error al crear usuario");
  }

  return response.json();
}

export async function loginUser(credentials) {
  const response = await fetch(`${AUTH_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || "Error al iniciar sesión");
  }

  return response.json();
}

export const fetchProducts = async ({ signal } = {}) => {
    const response = await fetch(API_URL, { signal });

    if (!response.ok) {
        throw new Error(`Error ${response.status} al obtener productos`);
    }

    const json = await response.json();
    return json.data;
};

export const fetchProductById = async (id, { signal } = {}) => {
    const response = await fetch(`${API_URL}/${id}`, { signal });

    if (!response.ok) {
        throw new Error(`Error ${response.status} al obtener el producto`);
    }

    const json = await response.json();
    return json.data;
};

export const createProduct = async (producto, authHeaders = {}) => {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            ...authHeaders,
        },
        body: JSON.stringify(producto),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Error ${response.status} al crear producto`);
    }

    return await response.json();
};

export const fetchPerfil = async (authHeaders = {}, { signal } = {}) => {
  const response = await fetch(`${AUTH_API_URL}/perfil`, {
    headers: {
      ...authHeaders,
    },
    signal,
  });

  if (!response.ok) {
    throw await buildError(response, `Error ${response.status} al obtener el perfil`);
  }

  const json = await response.json();
  return json.data;
};

export const createOrder = async (orderData, authHeaders = {}) => {
  const response = await fetch(ORDERS_API_URL, {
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
  const response = await fetch(`${ORDERS_API_URL}/mis-pedidos`, {
    headers: {
      ...authHeaders,
    },
    signal,
  });

  if (!response.ok) {
    throw await buildError(response, `Error ${response.status} al obtener tus pedidos`);
  }

  const json = await response.json();
  return json.data;
};