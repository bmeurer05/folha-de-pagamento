export async function api(path, options = {}) {
  const method = options.method ?? 'GET';
  const headers = {};
  if (method !== 'GET') {
    const csrf = await api('/csrf');
    headers[csrf.headerName] = csrf.token;
    if (options.body instanceof URLSearchParams) {
      headers['Content-Type'] = 'application/x-www-form-urlencoded';
    } else if (options.body) {
      headers['Content-Type'] = 'application/json';
    }
  }

  const body = options.body instanceof URLSearchParams ? options.body : JSON.stringify(options.body);
  const response = await fetch('/api' + path, { method, headers, body, cache: 'no-store' });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    const fallback = response.status === 401 ? 'Autenticação necessária.' : 'Não foi possível concluir a operação.';
    throw Object.assign(new Error(error.mensagem || fallback), { status: response.status });
  }
  return response.status === 204 ? undefined : response.json();
}
