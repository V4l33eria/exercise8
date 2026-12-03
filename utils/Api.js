export default class Api {
  constructor(baseUrl, userPath = '/user') {
    this.baseUrl = baseUrl;
    this.userPath = userPath;
  }

 _request(path, { method = 'GET', body } = {}) {
  const options = { method };

  if (body !== undefined) {
    // Sin header Content-Type: fetch envía el string como text/plain
    // y el navegador lo trata como petición "simple" (sin preflight).
    options.body = JSON.stringify(body);
  }

  return fetch(`${this.baseUrl}${path}`, options).then((res) => {
    if (!res.ok) {
      return Promise.reject(new Error(`Error: ${res.status}`));
    }
    return res.status === 204 ? null : res.json();
  });
}

  // ----- Posts -----
  getCards() {
    return this._request('/cards');
  }

  createCard(data) {
    return this._request('/cards', { method: 'POST', body: data });
  }

  // PUT reemplaza el recurso completo: envía siempre el post entero
  updateCard(id, data) {
    return this._request(`/cards/${encodeURIComponent(id)}`, { method: 'PUT', body: data });
  }

  deleteCard(id) {
    return this._request(`/cards/${encodeURIComponent(id)}`, { method: 'DELETE' });
  }

  // ----- Usuario -----
  getUser() {
    if (this.userPath) return this._request(this.userPath);
    return Promise.resolve().then(() => JSON.parse(localStorage.getItem('stargram-user')) || {});
  }

  updateUser(data) {
    if (this.userPath) return this._request(this.userPath, { method: 'PUT', body: data });
    return Promise.resolve().then(() => {
      localStorage.setItem('stargram-user', JSON.stringify(data));
      return data;
    });
  }
}
