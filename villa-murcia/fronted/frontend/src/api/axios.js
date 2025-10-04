import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:3000/api', 
});

export const fetchPedidoById = (id) => {
  return API.get(`/pedidos/${id}`);
};

export default API;
