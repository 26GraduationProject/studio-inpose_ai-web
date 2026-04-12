export function useAuth() {
  const token = localStorage.getItem('token');
  return { isLogin: !!token, token };
}