/**
 * Returns the API base URL.
 *
 * At runtime the value comes from window.__GE_TELEVERSE_CONFIG__ (injected by
 * /ge-televerse-config.js which is populated from the $API_BASE_URL env var at
 * container start).  Falls back to '/api' when the config is absent.
 */
export const getApiBaseUrl = () => {
    var cfg = window.__GE_TELEVERSE_CONFIG__;
    if (cfg && typeof cfg.API_BASE_URL === 'string') {
        return cfg.API_BASE_URL;
    }
    return '/api';
};
