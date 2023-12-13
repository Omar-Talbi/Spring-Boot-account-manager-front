/* eslint-disable */
import { authHeader, api } from '../_helpers';
import router from '../router'
import axios from 'axios'
export const accountService = {
    getAll,
    deleteAccount,
    save
};

function getAll() {
    const requestOptions = {
        method: 'GET',
        headers: authHeader()
    };
    return fetch(`${api.path}/accounts`, requestOptions).then(handleResponse);
}

function save(account) {
    const requestOptions = {
        headers: authHeader()
    }    
    return axios.post(`${api.path}/accounts`, account, requestOptions)
}

function deleteAccount(id) {
    const requestOptions = {
        method: 'DELETE',
        headers: authHeader()
    };

    return fetch(`${api.path}/accounts/${id}`, requestOptions);
}



function handleResponse(response) {
    return response.text().then(text => {
        const data = text && JSON.parse(text);
        if (!response.ok) {
            if (response.status === 401) {
                // auto logout if 401 response returned from api
                logout();
                location.reload(true);
            }

            const error = (data && data.message) || response.statusText;
            return Promise.reject(error);
        }

        return data;
    });
}