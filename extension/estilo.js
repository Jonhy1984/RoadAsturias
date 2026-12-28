// Cómo se ven los datos encima de la tele. --u es el centésimo del ancho, sin que falte alto: todo crece con la pantalla.
const ESTILO = `
.todo { all: initial; position: absolute; inset: 0; --u: min(1vw, 1.78vh); --fondo: rgb(16 27 54 / var(--tapa, .55)); display: block; overflow: hidden; pointer-events: none; color: #fff; font: 600 calc(1.15 * var(--u))/1.2 RoadAsturias, "Trebuchet MS", system-ui, sans-serif; font-variant-numeric: tabular-nums; text-shadow: 0 .1em .25em rgb(0 0 0 / .75); user-select: none; -webkit-user-select: none; }
[hidden] { display: none !important; }
.z1 { --color: #8b949c; } .z2 { --color: #2a86e0; } .z3 { --color: #3fae49; } .z4 { --color: #f7c600; } .z5 { --color: #f57c14; } .z6 { --color: #e0252d; } .z7 { --color: #85081a; } .sin-zona { --color: #d9cfb4; }
.caja { position: absolute; box-sizing: border-box; background: var(--fondo); border: .14em solid rgb(255 255 255 / .35); border-radius: .9em; }
small { font-size: 1em; font-weight: 600; }
b { font-weight: 800; }
button { all: unset; box-sizing: border-box; padding: .3em .8em; border: .16em solid #17324d; border-radius: .6em; background: rgb(255 255 255 / .92); color: #17324d; font: 700 1.15em/1.25 RoadAsturias, "Trebuchet MS", system-ui, sans-serif; text-align: center; text-shadow: none; cursor: pointer; pointer-events: auto; }
button:hover { filter: brightness(.93); }
button:disabled { opacity: .5; cursor: default; }
.parar { background: rgb(190 32 38 / .95); color: #fff; }

.centro { left: 50%; top: 1.3em; width: 37em; height: 6.6em; translate: -50%; padding: .5em 1.2em .8em; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; overflow: hidden; white-space: nowrap; }
.centro small { display: block; }
.centro div > b { font-size: 2.1em; line-height: 1.1; }
.objetivo { padding-left: .7em; border-left: .6em solid var(--color); }
.vatios { font-size: 5em; font-weight: 800; line-height: 1; }
.queda { text-align: right; }
.hecho { position: absolute; left: 0; bottom: 0; height: .45em; background: #ffd23f; }
.centro.solo { width: auto; min-width: 12em; display: block; text-align: center; }

.recado { left: 50%; top: 8.6em; translate: -50%; max-width: 44em; padding: .4em 1.1em; font-size: 1.15em; text-align: center; --tapa: .75; }
.recado.corte { background: rgb(190 32 38 / .92); }
.recado button { margin: .4em .3em .2em; }
.cuenta { left: 50%; top: 8.6em; translate: -50%; display: flex; align-items: center; gap: .8em; padding: .1em 1.1em; white-space: nowrap; --tapa: .75; }
.cuenta b { font-size: 4.6em; line-height: 1.15; color: #ffd23f; }
.cuenta small { font-size: 1.6em; }
.cuenta:not([hidden]) ~ .recado { top: 14.8em; }

.lado { bottom: 1.2em; width: 17em; padding: .5em 1em .7em; }
.con-tira .lado { bottom: 5.4em; }
.pasos { left: 1.4em; }
.datos { right: 1.4em; }
.linea { display: flex; align-items: baseline; justify-content: space-between; }
.linea b { font-size: 1.6em; }
.paso { display: flex; justify-content: space-between; margin-top: .18em; padding: .12em .6em .12em .5em; border-left: .5em solid var(--color); border-radius: 0 .35em .35em 0; background: rgb(255 255 255 / .12); }
.paso.ahora { background: color-mix(in srgb, var(--color) 78%, transparent); }
.grupo { display: grid; }
.grupo.series { grid-template-columns: 2.8em 1fr; align-items: center; }
.grupo .veces { font-size: 1.15em; font-weight: 800; }
.mas { margin-top: .2em; text-align: right; font-weight: 700; }
.cifras { display: grid; grid-template-columns: 1fr 1.15fr; gap: 0 .6em; white-space: nowrap; }
.cifras b { font-size: 1.6em; line-height: 1.35; }
.datos .linea { margin-top: .25em; padding-top: .2em; border-top: .1em solid rgb(255 255 255 / .3); }
.botones { display: grid; grid-template-columns: 1fr 1fr 2.4em; gap: .5em; margin-top: .3em; }
.botones .cristal { display: grid; place-items: center; padding: 0; background: rgb(255 255 255 / .2); }
.cristal i { width: 1.1em; height: 1.1em; border: .14em solid #fff; border-radius: 50%; background: linear-gradient(90deg, #fff 50%, transparent 50%); }

.tira { left: 0; right: 0; bottom: 0; height: 4.2em; border-width: .1em 0 0; border-radius: 0; background: rgb(255 255 255 / calc(var(--tapa, .55) * .8)); }
.tira svg { position: absolute; inset: 0; width: 100%; height: 100%; opacity: .85; }
.tira path { fill: var(--color); }
.pasado { position: absolute; inset: 0 auto 0 0; background: rgb(255 255 255 / .5); border-right: .28em solid #17324d; }
`;
