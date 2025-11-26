// Auth utility functions

// Cookie helper functions (for middleware compatibility)
const setCookie = (name, value, days = 7) => {
  if (typeof document !== 'undefined') {
    const expires = new Date(Date.now() + days * 864e5).toUTCString();
    document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
  }
};

const deleteCookie = (name) => {
  if (typeof document !== 'undefined') {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
  }
};

export const setToken = (token) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('token', token);
    setCookie('token', token); // Also set cookie for middleware
  }
};

export const getToken = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('token');
  }
  return null;
};

export const removeToken = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('token');
    deleteCookie('token'); // Also remove cookie
  }
};

export const setUser = (user) => {
  if (typeof window !== 'undefined' && user) {
    localStorage.setItem('user', JSON.stringify(user));
    setCookie('user', JSON.stringify(user)); // Also set cookie for middleware
  }
};

export const getUser = () => {
  if (typeof window !== 'undefined') {
    try {
      const user = localStorage.getItem('user');
      if (user === 'undefined' || user === 'null') {
        localStorage.removeItem('user');
        return null;
      }
      return user ? JSON.parse(user) : null;
    } catch (error) {
      console.error('Error parsing user from localStorage:', error);
      localStorage.removeItem('user'); // Clear invalid data
      return null;
    }
  }
  return null;
};

export const removeUser = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('user');
    deleteCookie('user'); // Also remove cookie
  }
};

export const isAuthenticated = () => {
  return !!getToken();
};

export const logout = () => {
  removeToken();
  removeUser();
  if (typeof window !== 'undefined') {
    window.location.href = '/';
  }
};

export const isAdmin = () => {
  const user = getUser();
  console.log('Checking isAdmin, user:', user);
  if (!user) return false;

  // Check if user has ADMIN role in roles array
  if (user.roles && Array.isArray(user.roles)) {
    console.log('User roles:', user.roles);
    const hasAdminRole = user.roles.some(role =>
      role === 'ADMIN' || role === 'ROLE_ADMIN' || (typeof role === 'object' && role.name === 'ADMIN')
    );
    console.log('Has admin role (array):', hasAdminRole);
    return hasAdminRole;
  }

  // Fallback: check for single role property
  console.log('User role (single):', user.role);
  return user.role === 'ADMIN';
};
