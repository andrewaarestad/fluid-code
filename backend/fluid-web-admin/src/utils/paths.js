const API_URL = process.env.FLUID_API_URL;
const ADMIN_URL = API_URL.replace('/api/', '/admin/');

export const PATHS = {
    auth: {
        login: () => `${API_URL}login`
    },
    download: {
        get: (id, token, start, end) => `${ADMIN_URL}data/download.csv?particleId=${id}&token=${token}&startTimeUnixMs=${start}&endTimeUnixMs=${end}`
    },
    user: {
        getMyProfile: () => `${API_URL}profile`
    },
    users: {
        get: () => `${ADMIN_URL}users?page=1&pageSize=10000000`
    },
    meters: {
        get: () => `${ADMIN_URL}meters`
    },
    meter: {
        get: (id) => `${ADMIN_URL}meters/${id}`
    },
    data: {
        get: (id, zoom, startDate) => `${API_URL}data/barchart?meterId=${id}&resolution=${zoom}&start=${startDate}&format=csv&sortedBy=ascending`
    },
    raw: {
        get: (id, minutes) => `${ADMIN_URL}data/raw.csv?particleId=${id}&timeWindowMinutes=${minutes}&verbose=0`
    },
};
