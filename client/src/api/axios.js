import axios from 'axios'

const api = axios.create({
    baseURL: 'https://vidsage-yjyw.onrender.com/api/v1',
    withCredentials: true,
    timeout: 60000
})

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('accessToken')
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

export default api