export async function makeAPIRequest<T>(url: string, headers: object, body?: object): Promise<T | null> {
  try {
    console.error("gleb")
    const init: RequestInit = {
      headers
    };
    if (body) init.body = JSON.stringify(body);

    console.error(init)
    const response = await fetch(url, init);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    console.error(response)
    const jsonResponse = await response.json()
    console.error(jsonResponse)
    return (jsonResponse) as T;
  } catch (error) {
    console.error("Error making API request:", error);
    return null;
  }
}
