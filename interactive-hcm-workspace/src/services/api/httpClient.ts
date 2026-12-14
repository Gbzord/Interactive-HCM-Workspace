export async function apiGet(endpoint: string): Promise<unknown> {
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, "");
  if (!apiBaseUrl) {
    throw new Error("VITE_API_BASE_URL não está configurada.");
  }

  const response = await fetch(`${apiBaseUrl}${endpoint}`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Falha na API (${response.status} ${response.statusText}).`);
  }

  try {
    const body: unknown = await response.json();
    return body;
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error("A API retornou uma resposta JSON inválida.", { cause: error });
    }
    throw error;
  }
}
