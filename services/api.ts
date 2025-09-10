import axios from "axios";
const api = axios.create({
  baseURL: "http://100.84.163.118:5231",
  timeout: 5000,
  headers: {
    "Content-Type": "application/json"
  },
});
export default api;