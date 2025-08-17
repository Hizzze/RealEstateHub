import axios from 'axios';

const API_URL = 'http://localhost:5286/api/favorite';

export const addFavorite = async (userId :string ,propertyId: string) => {
    const response = await axios.post(`${API_URL}/add`, null, {
        params: { userId, propertyId },
    });
    return response.data;
};

export const removeFavorite = async (userId: string, propertyId: string) => {
    const response = await axios.delete(`${API_URL}/remove`, {
        params: { userId, propertyId },
    });
    return response.data;
};

// export const getFavoritesForUser = async (userId : string) => {
//     const response = await axios.get(`${API_URL}/byIds/`, {
//         params: { userId },
//     });
//     return response.data;
// };

export const getFavoritesForUser = async (userId : string) => {
    const response = await axios.get(`${API_URL}/user/${userId}`);
    return response.data;
};
