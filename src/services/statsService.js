import config from '../config/config';

const getSummary = async () => {
  const res = await fetch(`${config.API_BASE_URL}/stats/summary`, {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  });
  if (!res.ok) throw new Error('Failed to fetch summary');
  return res.json();
};

const getRevenueDetails = async () => {
  const res = await fetch(`${config.API_BASE_URL}/stats/revenue`, {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  });
  if (!res.ok) throw new Error('Failed to fetch revenue details');
  return res.json();
};

export default {
  getSummary,
  getRevenueDetails
};
