export async function makeAPIRequest(url, headers, body) {
    try {
        const response = await fetch(url, {
            headers,
            body: JSON.stringify(body)
        });
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return (await response.json());
    }
    catch (error) {
        console.error("Error making API request:", error);
        return null;
    }
}
