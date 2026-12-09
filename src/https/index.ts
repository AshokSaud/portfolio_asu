
import axios from 'axios'

const API = axios.create({
    baseURL:"https://asuportfolio-backend.onrender.com/api",
    headers:{
        "Content-Type":"application/json",
        "Accept": "application/json"
    }
})

export {API}