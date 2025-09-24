import axios from "axios";
const api_img = axios.create({
    baseURL: "http://10.0.2.2:5231",
    timeout: 15000,
});
export default api_img;