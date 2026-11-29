const RAW_API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:3000/api/productos'
).replace(/\/+$/, '');

const API_ORIGIN = RAW_API_URL.replace(/\/api(\/productos)?$/, '');
const API_URL = `${API_ORIGIN}/api/productos`;
const AUTH_API_URL = `${API_ORIGIN}/api/auth`;
const ORDERS_API_URL = `${API_ORIGIN}/api/pedidos`;

const buildError = async (response, fallbackMessage) => {
  const errorData = await response.json().catch(() => ({}));
  const error = new Error(errorData.message || fallbackMessage);
  error.status = response.status;
  return error;
};

export const fetchProducts = async ({ signal } = {}) => {
  const response = await fetch(API_URL, { signal });

  if (!response.ok) {
    throw await buildError(response, `Error ${response.status} al obtener productos`);
  }

  const json = await response.json();
  return json.data;
};

export const fetchProductById = async (id, { signal } = {}) => {
  const response = await fetch(`${API_URL}/${id}`, { signal });

  if (!response.ok) {
    throw await buildError(response, `Error ${response.status} al obtener el producto`);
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
    throw await buildError(response, `Error ${response.status} al crear producto`);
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