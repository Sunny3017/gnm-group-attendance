// Resolve the API base URL.
//
// The dev-only value in `frontend/.env` (http://localhost:5000) must NEVER leak
// into a production build: on any device other than the dev machine, `localhost`
// points at the device itself, so logins silently fail "on phone but not laptop".
const envUrl = import.meta.env.VITE_API_URL;
const isLocalUrl =
  !envUrl || envUrl.includes('localhost') || envUrl.includes('127.0.0.1');

const API_BASE_URL = isLocalUrl
  ? import.meta.env.PROD
    ? 'https://gnm-group-attendance.onrender.com'
    : `${window.location.protocol}//${window.location.hostname}:5000`
  : envUrl;

export default API_BASE_URL;
