// Qué es cada aparato: cómo buscarlo y qué datos pedirle. Las órdenes al rodillo van aparte, en mando.js.
import { crearLectorPotencia, leerIndoorBike, leerPulso } from './lectura.js';

// Los que mandan en los vatios. El rodillo también se anuncia como medidor de potencia: aquí se aparta.
export const PEDALES = {
  nombre: 'Pedales',
  filtros: [{ services: ['cycling_power'] }, { namePrefix: 'ASSIOMA' }, { namePrefix: 'Assioma' }, { namePrefix: 'Favero' }],
  excluir: [{ namePrefix: 'KICKR' }, { namePrefix: 'Wahoo' }],
  fuentes: [
    { id: 'Potencia', servicio: 'cycling_power', caracteristica: 'cycling_power_measurement', crearLector: crearLectorPotencia },
  ],
};

export const RODILLO = {
  nombre: 'Rodillo',
  filtros: [{ services: ['fitness_machine'] }, { namePrefix: 'KICKR' }, { namePrefix: 'Wahoo' }],
  // El KICKR manda unos 10 datos por segundo por cada fuente, y las dos dicen casi lo mismo.
  // La de reserva solo se pide si la primera falla o no trae cadencia.
  fuentes: [
    { id: 'FTMS', servicio: 'fitness_machine', caracteristica: 'indoor_bike_data', crearLector: () => leerIndoorBike },
    { id: 'Potencia', servicio: 'cycling_power', caracteristica: 'cycling_power_measurement', crearLector: crearLectorPotencia, reserva: true },
  ],
};

export const PULSO = {
  nombre: 'Pulso',
  filtros: [{ services: ['heart_rate'] }],
  fuentes: [
    { id: 'Pulso', servicio: 'heart_rate', caracteristica: 'heart_rate_measurement', crearLector: () => leerPulso },
  ],
};
