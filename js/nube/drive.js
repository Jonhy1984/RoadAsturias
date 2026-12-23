// Hablar con Google Drive. Solo se usa la carpeta escondida de la aplicación (appDataFolder): cada uno la suya.
// developers.google.com/workspace/drive/api/guides/appdata
const RAIZ = 'https://www.googleapis.com';
const CAMPOS = 'id,name,createdTime,appProperties';

export class Drive {
  #ficha;

  constructor(ficha) { this.#ficha = ficha; }

  async #pedir(camino, { consulta = {}, cabeceras = {}, ...opciones } = {}) {
    let respuesta;
    try {
      respuesta = await fetch(`${RAIZ}${camino}?${new URLSearchParams(consulta)}`, {
        ...opciones,
        headers: { Authorization: `Bearer ${this.#ficha}`, ...cabeceras },
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        cache: 'no-store',
        signal: AbortSignal.timeout(60000),
      });
    } catch (error) {
      throw new Error(error.name === 'TimeoutError' ? 'Drive tarda demasiado en contestar' : 'No consigo hablar con Drive. Mira el internet');
    }
    if (respuesta.ok) return respuesta;
    const motivo = await respuesta.json().then((r) => r.error?.errors?.[0]?.reason, () => undefined);
    if (respuesta.status === 401) throw Object.assign(new Error('El permiso de Google ha caducado. Vuelve a entrar'), { caducado: true });
    if (motivo === 'storageQuotaExceeded') throw new Error('No queda sitio en ese Google Drive');
    if (respuesta.status === 429 || /rateLimit/i.test(motivo ?? '')) throw new Error('Drive dice que voy demasiado deprisa. Prueba dentro de un rato');
    throw new Error(`Drive ha contestado con un error (${respuesta.status}${motivo ? `, ${motivo}` : ''})`);
  }

  /** De quién es: { id, correo }. */
  async cuenta() {
    const { user } = await (await this.#pedir('/drive/v3/about', { consulta: { fields: 'user(permissionId,emailAddress)' } })).json();
    if (!user?.permissionId) throw new Error('Google no dice de quién es la cuenta');
    return { id: user.permissionId, correo: user.emailAddress ?? '' };
  }

  /** Todos los archivos, del más viejo al más nuevo: { id, name, appProperties? }. */
  async listar() {
    const todos = [];
    let pageToken;
    do {
      const pagina = await (await this.#pedir('/drive/v3/files', { consulta: {
        spaces: 'appDataFolder', pageSize: 1000, orderBy: 'createdTime', fields: `nextPageToken,files(${CAMPOS})`, ...(pageToken && { pageToken }),
      } })).json();
      todos.push(...pagina.files);
      pageToken = pagina.nextPageToken;
    } while (pageToken);
    return todos;
  }

  async leer(id) { return (await this.#pedir(`/drive/v3/files/${encodeURIComponent(id)}`, { consulta: { alt: 'media' } })).json(); }

  /** Escribe un archivo entero. Con id cambia el que hay; sin él, crea uno. */
  async escribir({ id, nombre, dato, propiedades }) {
    const raya = `raya-${crypto.randomUUID()}`;
    const ficha = { ...(id ? {} : { name: nombre, parents: ['appDataFolder'] }), ...(propiedades && { appProperties: propiedades }) };
    const parte = (contenido) => `--${raya}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(contenido)}\r\n`;
    return (await this.#pedir(`/upload/drive/v3/files${id ? `/${encodeURIComponent(id)}` : ''}`, {
      method: id ? 'PATCH' : 'POST',
      consulta: { uploadType: 'multipart', fields: CAMPOS },
      cabeceras: { 'Content-Type': `multipart/related; boundary=${raya}` },
      body: `${parte(ficha)}${parte(dato)}--${raya}--`,
    })).json();
  }

  async borrar(id) { await this.#pedir(`/drive/v3/files/${encodeURIComponent(id)}`, { method: 'DELETE' }); }
}
