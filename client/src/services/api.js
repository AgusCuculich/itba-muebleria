const RAW_API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const API_ORIGIN = RAW_API_URL.replace(/\/api\/productos\/?$/, '').replace(/\/+$/, '');
const PRODUCTS_URL = `${API_ORIGIN}/api/productos`;
const AUTH_URL = `${API_ORIGIN}/api/auth`;

export const fetchProducts = async ({ signal } = {}) => {
    const response = await fetch(PRODUCTS_URL, { signal });

    if (!response.ok) {
        throw new Error(`Error ${response.status} al obtener productos`);
    }

    const json = await response.json();
    return json.data;
};

export const fetchProductById = async (id, { signal } = {}) => {
    const response = await fetch(`${PRODUCTS_URL}/${id}`, { signal });

    if (!response.ok) {
        throw new Error(`Error ${response.status} al obtener el producto`);
    }

    const json = await response.json();
    return json.data;
};

export const createProduct = async (producto) => {
    const response = await fetch(PRODUCTS_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(producto),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Error ${response.status} al crear producto`);
    }

    return await response.json();
};

async function postAuth(endpoint, credentials) {
    const response = await fetch(`${AUTH_URL}${endpoint}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
    });

    const json = await response.json().catch(() => ({}));

    if (!response.ok) {
        const error = new Error(json.message || 'Error de autenticación');
        error.status = response.status;
        throw error;
    }

    return json.data;
}

export const registerUser = async ({ email, password }) => {
    return await postAuth('/register', { email, password });
};

export const loginUser = async ({ email, password }) => {
    return await postAuth('/login', { email, password });
};
