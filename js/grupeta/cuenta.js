// La clave de Claude de este aparato y lo que se lleva gastado con ella: { clave, gastado: dólares }.
// Vive en este Chrome y en ningún sitio más. El nombre no empieza por «roadasturias.» a propósito: así no entra en la copia de seguridad,
// y a Drive tampoco va. Es una por aparato y no por perfil: el saldo es el mismo.
const CUENTA = 'claude-roadasturias';

export function cuentaClaude() {
  try {
    const { clave, gastado } = JSON.parse(localStorage.getItem(CUENTA) ?? '{}');
    return typeof clave === 'string' ? { clave, gastado: gastado > 0 ? gastado : 0 } : null;
  } catch { return null; }
}

function escribir(cuenta) {
  try { localStorage.setItem(CUENTA, JSON.stringify(cuenta)); } catch {
    throw new Error('Chrome no me deja guardar. Puede que no quede sitio o que sea una ventana de incógnito.');
  }
}

/** Deja la clave limpia, o null si es imposible que lo sea. */
export function limpiarClave(texto) {
  const clave = String(texto ?? '').trim();
  return /^sk-ant-[\w-]{20,200}$/.test(clave) ? clave : null;
}

export function guardarClave(clave) { escribir({ clave, gastado: cuentaClaude()?.gastado ?? 0 }); }
export function quitarClave() { localStorage.removeItem(CUENTA); }

/** Suma lo que acaba de costar una respuesta. */
export function gastar(dolares) {
  const cuenta = cuentaClaude();
  if (cuenta) try { escribir({ ...cuenta, gastado: cuenta.gastado + dolares }); } catch { /* sin sitio: solo se pierde la cuenta */ }
}

/** «0,03 $». Por debajo de un céntimo se dice así, para que no parezca gratis. */
export function enDolares(n) {
  if (n > 0 && n < 0.01) return 'menos de 0,01 $';
  return `${n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $`;
}
