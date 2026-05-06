import axios from 'axios';

const API_URL = 'http://localhost:8000';

const api = axios.create({
    baseURL: API_URL,
});

export const checkModelStatus = async () => {
    const response = await api.get('/model_status');
    return response.data;
};

export const trainModel = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/train', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};

export const predictFrame = async (base64Image: string) => {
    const response = await api.post('/predict_frame', { image: base64Image });
    return response.data;
};

export const predictImage = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/predict_image', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};
