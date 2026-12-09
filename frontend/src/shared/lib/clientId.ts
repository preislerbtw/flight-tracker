const KEY = 'ft_client_id';
let memoryId: string | null = null;

// uuid anônimo por navegador: separa favoritos/histórico de cada visitante.
export function getClientId(): string {
  try {
    let id = localStorage.getItem(KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    memoryId ??= crypto.randomUUID();
    return memoryId;
  }
}