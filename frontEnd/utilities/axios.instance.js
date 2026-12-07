import axios from "axios"

const base = "/api/v1"
export const axiosInstance = axios.create({
    baseURL: import.meta.env.VITE_URI+base,
    withCredentials: true,
    headers: {"Content-Type": "application/json"}
})

