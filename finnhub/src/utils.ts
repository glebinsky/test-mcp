export async function makeAPIRequest<T>(url: string, headers: object, body?: object): Promise<T | null> {
  try {
    const init: RequestInit = {
      headers
    };
    if (body) init.body = JSON.stringify(body);

    const response = await fetch(url, init);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    const jsonResponse = await response.json()
    // console.error(jsonResponse)
    return (jsonResponse) as T;
  } catch (error) {
    console.error("Error making API request:", error);
    return null;
  }
}

type ValuesResponse = {
  values?: string[];
  error?: string;
  warning?: string;
};

export async function fetchSecurityTypes(): Promise<string[]> {
  try {
    const res = await fetch("https://api.openfigi.com/v3/mapping/values/securityType");

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    }

    const { values, error, warning }= await res.json() as ValuesResponse ;

    if (error) throw new Error(error);
    if (warning) throw new Error(warning);

    return values!;
  } catch (error) {
    console.error("Error making API request:", error);
    return [];
  }
}
