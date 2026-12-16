
const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    PROFILE: '/auth/profile',
  },

  ADMIN: {
    UPDATE_PROFILE: '/admin/profile',
    CHANGE_PASSWORD: '/admin/change-password',
  },

  DASHBOARD: {
    STATS: '/dashboard/stats',
  },

  PRODUCTS: {
    LIST: '/products',
    DETAIL: (id) => `/products/${id}`,
    CREATE: '/products',
    UPDATE: (id) => `/products/${id}`,
    DELETE: (id) => `/products/${id}`,
  },

  CATEGORIES: {
    LIST: '/categories',
    DETAIL: (id) => `/categories/${id}`,
    CREATE: '/categories',
    UPDATE: (id) => `/categories/${id}`,
    DELETE: (id) => `/categories/${id}`,
  },

  QUOTES: {
    LIST: '/quotes',
    DETAIL: (id) => `/quotes/${id}`,
    CREATE: '/quotes',
    UPDATE: (id) => `/quotes/${id}`,
  },

  CONTACTS: {
    LIST: '/contacts',
    DETAIL: (id) => `/contacts/${id}`,
    CREATE: '/contacts',
    UPDATE: (id) => `/contacts/${id}`,
    DELETE: (id) => `/contacts/${id}`,
  },

  UPLOADS: {
    IMAGES: '/uploads/images',
  },
};

export default API_ENDPOINTS;
