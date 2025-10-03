export function isUnauthorizedError(error: Error): boolean {
  return /^401: .*Unauthorized/.test(error.message);
}

export function logout() {
  localStorage.removeItem("auth_token");
  window.location.href = "/login";
}
