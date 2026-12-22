// Qué es cada aparato: cómo buscarlo y qué datos pedirle. Solo lectura: no se le manda ninguna orden.
import { crearLectorPotencia, leerIndoorBike, leerPulso } from './lectura.js';

export const RODILLO = {
  nombre: 'Rodillo',
  filtros: [{ services: ['fitness_machine'] }, { namePrefix: 'KICKR' }, { namePrefix: 'Wahoo' }],
  // Por orden de preferencia: si la primera fuente da el dato, manda sobre la segunda
  fuentes: [
    { id: 'FTMS', servicio: 'fitness_machine', caracteristica: 'indoor_bike_data', crearLector: () => leerIndoorBike },
    { id: 'Potencia', servicio: 'cycling_power', caracteristica: 'cycling_power_measurement', crearLector: crearLectorPotencia },
  ],
};

export const PULSO = {
  nombre: 'Pulso',
  filtros: [{ services: ['heart_rate'] }],
  fuentes: [
    { id: 'Pulso', servicio: 'heart_rate', caracteristica: 'heart_rate_measurement', crearLector: () => leerPulso },
  ],
};
