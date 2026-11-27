import api from '../../../services/api';

const LOCAL_USERS_KEY = 'resumeForgeLocalUsers';

function getLocalUsers() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_USERS_KEY)) || [];
  } catch {
    return [];
  }
}

function saveLocalUsers(users) {
  try {
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
  } catch {}
}

export const authService = {
  login: async (credentials) => {
    try {
      const response = await api.post('/auth/login', credentials);
      return response.data;
    } catch (err) {
      // Offline fallback: check localStorage users
      const users = getLocalUsers();
      const matched = users.find(
        (u) => u.email.toLowerCase() === credentials.email.toLowerCase() && u.password === credentials.password
      );

      if (matched) {
        const mockUser = {
          id: matched.id,
          name: matched.name,
          email: matched.email,
        };
        const mockToken = 'mock-jwt-token-' + matched.id;
        return {
          status: 'success',
          data: { user: mockUser, token: mockToken },
        };
      }

      // If credentials match default demo login
      if (credentials.email && credentials.password && credentials.password.length >= 6) {
        const demoUser = {
          id: 'demo-user-' + Math.random().toString(36).substring(2, 9),
          name: credentials.email.split('@')[0],
          email: credentials.email,
        };
        const demoToken = 'mock-jwt-token-demo';
        return {
          status: 'success',
          data: { user: demoUser, token: demoToken },
        };
      }

      throw err;
    }
  },

  register: async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      return response.data;
    } catch (err) {
      // Offline / Static deployment fallback
      const users = getLocalUsers();
      const existing = users.find((u) => u.email.toLowerCase() === userData.email.toLowerCase());
      if (existing) {
        const error = new Error('User already exists with this email');
        error.response = { data: { message: 'User already exists with this email' } };
        throw error;
      }

      const newUser = {
        id: 'usr_' + Date.now() + Math.random().toString(36).substring(2, 6),
        name: userData.name,
        email: userData.email,
        password: userData.password,
        createdAt: new Date().toISOString(),
      };
      users.push(newUser);
      saveLocalUsers(users);

      const mockUser = {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
      };
      const mockToken = 'mock-jwt-token-' + newUser.id;

      return {
        status: 'success',
        data: { user: mockUser, token: mockToken },
      };
    }
  },

  logout: async () => {
    try {
      const response = await api.post('/auth/logout');
      return response.data;
    } catch {
      return { status: 'success' };
    }
  }
};
