const devBaseUrl = 'http://localhost:8001';
const prodBaseUrl = '/api';
const timeout = 50000;

export const BASE_URL = import.meta.env.DEV ? devBaseUrl : prodBaseUrl;
export const TIMEOUT = timeout;
