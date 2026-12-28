import axios from 'axios';
import { API_BASE_URL } from '../apiConfig';
import { logOut } from '../features/auth/authSlice';

/**
 * Centrally handle user logout with audit trail recording
 * @param {Function} dispatch - Redux dispatch
 * @param {Function} navigate - React Router navigate
 * @param {Object} currentUser - Current user object from redux (optional)
 */
export const handleUserLogout = async (dispatch, navigate, currentUser = null) => {
  const userName = currentUser?.userName || currentUser?.data?.userName || sessionStorage.getItem('currentUserName') || '';
  const role = currentUser?.role || currentUser?.data?.role || '';
  const userId = currentUser?.id || currentUser?.data?.id || sessionStorage.getItem('user') || '';
  const branchId = currentUser?.selectedBranch || currentUser?.data?.selectedBranch || localStorage.getItem('selectedBranch') || 'HQ';

  try {
    if (userName) {
      await axios.post(`${API_BASE_URL}/auth/logout`, {
        employeeName: userName,
        role: role,
        userId: userId,
        branchId: branchId,
      });
    }
  } catch (err) {
    console.error('Failed to notify logout to backend:', err);
  } finally {
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('currentUserName');
    localStorage.removeItem('UserPassInfo');
    if (dispatch) {
      dispatch(logOut());
    }
    if (navigate) {
      navigate('/');
    }
  }
};
