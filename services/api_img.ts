import axios from "axios";
const api_img = axios.create({
    baseURL: "https://audrina-subultimate-ghostily.ngrok-free.dev",
    timeout: 15000,
});
export default api_img;