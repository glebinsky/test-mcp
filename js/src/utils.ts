export async function makeAPIRequest<T>(url: string, headers: object, body: object): Promise<T | null> {
  try {
    const response = await fetch(
      url,
      {
        headers,
        body: JSON.stringify(body)
      }
    );
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    return (await response.json()) as T;
  } catch (error) {
    console.error("Error making API request:", error);
    return null;
  }
}
