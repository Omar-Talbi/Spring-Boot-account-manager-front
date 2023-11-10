/* eslint-disable */
import { authHeader, api } from '../_helpers';
import router from '../router'
import axios from 'axios'
export const clientService = {
    getAll,
    deleteClient,
    save,
    searchByCin
};

function getAll() {
    const requestOptions = {
        method: 'GET',
        headers: authHeader()
    };
    return fetch(`${api.path}/clients`, requestOptions).then(handleResponse);
}

function save(client) {
    const requestOptions = {
        headers: authHeader()
    }    
    return axios.post(`${api.path}/clients`, client, requestOptions)
}

function searchByCin(cin) {
    const requestOptions = {
        headers: authHeader()
    }    
    return axios.get(`${api.path}/clients/search/${cin}`, requestOptions)
}

function deleteClient(id) {
    const requestOptions = {
        method: 'DELETE',
        headers: authHeader()
    };

    return fetch(`${api.path}/clients/${id}`, requestOptions);
}


function handleResponse(response) {
    return response.text().then(text => {
        const data = text && JSON.parse(text);
        if (!response.ok) {
            if (response.status === 403) {
                localStorage.clear()
                this.router.push('/')
                location.reload(true);
            }

            const error = (data && data.message) || response.statusText;
            return Promise.reject(error);
        }

        return data;
    });
}