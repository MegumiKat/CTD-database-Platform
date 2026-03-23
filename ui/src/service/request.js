import axios from 'axios';
import { TIMEOUT } from '@/config/config';

axios.defaults.timeout = TIMEOUT;
axios.defaults.baseURL = '';

/**
 * http request interceptor
 */

axios.interceptors.request.use(
  (config) => {
    config.data = JSON.stringify(config.data);
    config.headers = {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      Authorization: `Bearer ${
        JSON.parse(sessionStorage.getItem('user')).access_token
      }`,
    };
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * http response interceptor
 */

axios.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * GET request
 * @param url
 * @param params
 * @returns {Promise}
 */

export function get(url, params = {}) {
  return new Promise((resolve, reject) => {
    axios
      .get(url, {
        params: params,
      })
      .then((response) => {
        resolve(response.data);
      })
      .catch((error) => {
        reject(error);
      });
  });
}

/**
 * POST request
 * @param url
 * @param data
 * @returns {Promise}
 */

export function post(url, data) {
  return new Promise((resolve, reject) => {
    axios
      .post(url, data)
      .then((response) => {
        resolve(response.data);
      })
      .catch((error) => {
        reject(error);
      });
  });
}

/**
 * Post request for downloading files
 * @param url
 * @param data
 * @returns {Promise}
 */

export function download(url, data) {
  return new Promise((resolve, reject) => {
    axios
      .post(url, data, {
        responseType: 'blob',
      })
      .then((response) => {
        resolve(response);
      })
      .catch((error) => {
        reject(error);
      });
  });
}

/**
 * PUT request
 * @param url
 * @param data
 * @returns {Promise}
 */

export function put(url, data) {
  return new Promise((resolve, reject) => {
    axios
      .put(url, data)
      .then((response) => {
        resolve(response.data);
      })
      .catch((error) => {
        reject(error);
      });
  });
}

/**
 * DELETE request
 * @param url
 * @param params
 * @returns {Promise}
 */

export function del(url, params = {}) {
  return new Promise((resolve, reject) => {
    axios
      .delete(url, {
        params: params,
      })
      .then((response) => {
        resolve(response.data);
      })
      .catch((error) => {
        reject(error);
      });
  });
}

/**
 * Handle error response from requesting file download
 * @param error
 * @returns {Promise<string>} - A promise that resolves to an error message string
 */
export function handleErrorResponse(error) {
  return new Promise((resolve) => {
    if (error.response.data instanceof Blob) {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const responseData = JSON.parse(reader.result);
          resolve(responseData.detail || 'An unknown error occurred');
        } catch {
          resolve('An unknown error occurred');
        }
      };
      reader.onerror = () =>
        resolve('An error occurred while reading the error message');
      reader.readAsText(error.response.data);
    } else {
      resolve(error.response.statusText);
    }
  });
}
