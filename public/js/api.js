
const TOKEN_KEY = "cloudwear_token";

function getToken() {
    return sessionStorage.getItem(TOKEN_KEY);
}

function saveToken(token) {
    sessionStorage.setItem(TOKEN_KEY, token);
}

function logout() {
    sessionStorage.removeItem(TOKEN_KEY);
    window.location.replace("/");
}

async function apiRequest(
    endpoint,
    options = {}
) {
    const {
        auth = true,
        ...fetchOptions
    } = options;

    const headers = new Headers(
        fetchOptions.headers || {}
    );

    if (auth) {
        const token = getToken();

        if (!token) {
            logout();
            throw new Error("Please log in");
        }

        headers.set(
            "Authorization",
            `Bearer ${token}`
        );
    }

    if (
        fetchOptions.body &&
        !(fetchOptions.body instanceof FormData)
    ) {
        headers.set(
            "Content-Type",
            "application/json"
        );
    }

    const response = await fetch(
        `/api${endpoint}`,
        {
            ...fetchOptions,
            headers,
            cache: "no-store"
        }
    );

    const data = await response
        .json()
        .catch(() => ({}));

    if (response.status === 401 && auth) {
        logout();
        throw new Error("Session expired");
    }

    if (!response.ok) {
        const error = new Error(
            data.message ||
            `Request failed (${response.status})`
        );

        error.status = response.status;
        throw error;
    }

    return data;
}

async function getProtectedImage(id) {
    const token = getToken();

    if (!token) {
        logout();
        throw new Error("Please log in");
    }

    const response = await fetch(
        `/api/clothes/${id}/image`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            },
            cache: "no-store"
        }
    );

    if (response.status === 401) {
        logout();
        throw new Error("Session expired");
    }

    if (!response.ok) {
        throw new Error("Image unavailable");
    }

    const blob = await response.blob();

    return URL.createObjectURL(blob);
}