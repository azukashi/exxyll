const buildUrl = (base, params = {}) => {
    const url = new URL(base);
    for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== null) url.searchParams.set(key, value);
    }
    return url.toString();
};

const fetchJson = async (base, params) => {
    const response = await fetch(buildUrl(base, params), { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
    return response.json();
};

module.exports = { buildUrl, fetchJson };
