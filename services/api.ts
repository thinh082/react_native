import axios from "axios";

const api = axios.create({
    baseURL: "https://audrina-subultimate-ghostily.ngrok-free.dev",
    timeout: 15000,
    headers: {
        "Content-Type": "application/json"
    }
});
export default api;
