import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api', // Assume backend is on port 5000
});

export default api;
