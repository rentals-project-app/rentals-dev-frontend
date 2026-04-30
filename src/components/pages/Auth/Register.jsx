/**
 * Register page — redirects to the combined auth page (/login)
 * with the register tab pre-activated via URL state.
 *
 * The combined Login component handles both Sign In and Create Account.
 */
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Register() {
  const navigate = useNavigate();

  useEffect(() => {
    // Redirect to the combined auth page with register tab active
    navigate('/login', { state: { tab: 'register' }, replace: true });
  }, [navigate]);

  return null;
}
