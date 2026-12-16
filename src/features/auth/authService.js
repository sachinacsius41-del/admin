
import api from '../../api/axios';
import API_ENDPOINTS from '../../api/endpoints';

const login = async (credentials) => {
  const response = await api.post(
    API_ENDPOINTS.AUTH.LOGIN,
    credentials
  );

  if (response.data.token) {
    localStorage.setItem(
      'jermar_admin_token',
      response.data.token
    );

    localStorage.setItem(
      'jermar_admin',
      JSON.stringify(response.data.admin)
    );
  }

  return response.data;
};

const getProfile = async () => {
  const response = await api.get(API_ENDPOINTS.AUTH.PROFILE);
  return response.data;
};

const logout = () => {
  localStorage.removeItem('jermar_admin_token');
  localStorage.removeItem('jermar_admin');
};

const authService = {
  login,
  getProfile,
  logout,
};

export default authService;
