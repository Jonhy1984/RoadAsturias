// Las rutas que se pueden rodar. Una carretera nueva es una línea aquí y sus dos archivos en carreteras/.
// «hasta» es por dónde pasa y «alto», su punto más alto. Sin «como», es de ida y vuelta.

export const RUTAS = [
  { nombre: 'Arriondas – Cangas de Onís', archivo: 'realista/arriondas-cangas', hasta: 'La nueva, con gráficos realistas', km: '15', como: 'ida y vuelta sin parar', realista: true, alto: 'Punto más alto: 66 m' },
  { nombre: 'La Madera', archivo: 'gijon-la-pola', hasta: 'La Pola, por El Berrón', km: '47,5', alto: 'Punto más alto: 335 m' },
  { nombre: 'El Infanzón', archivo: 'gijon-la-villa', hasta: 'La Villa, por el Pedroso', km: '58,3', alto: 'Punto más alto: 245 m' },
  { nombre: 'La Campa', archivo: 'vuelta-la-campa', hasta: 'La Villa, La Pola y la Madera', km: '78,6', como: 'vuelta redonda', alto: 'Punto más alto: 396 m' },
  { nombre: 'El Fito', archivo: 'vuelta-el-fito', hasta: 'La Villa, Colunga, Arriondas y Nava', km: '141,2', como: 'vuelta redonda', alto: 'Punto más alto: 576 m' },
  { nombre: 'Ribadesella', archivo: 'vuelta-ribadesella', hasta: 'Sale de Colunga: la costa, Arriondas y el Fito', km: '63,1', como: 'vuelta redonda', alto: 'Punto más alto: 576 m' },
  { nombre: 'La Colladona', archivo: 'vuelta-las-cuencas', hasta: 'Langreo, Laviana, Mieres y San Tirso', km: '135,3', como: 'vuelta por las cuencas', alto: 'Punto más alto: 843 m' },
  { nombre: 'La Encrucijada', archivo: 'vuelta-la-encrucijada', hasta: 'La Pola, Nava, la Villa y el Infanzón', km: '96,0', como: 'vuelta redonda', alto: 'Punto más alto: 343 m' },
  { nombre: 'La Llama', archivo: 'vuelta-la-llama', hasta: 'La Pola, Nava, Colunga y la Villa', km: '120,8', como: 'vuelta redonda', alto: 'Punto más alto: 424 m' },
  { nombre: 'La Faya los Lobos', archivo: 'vuelta-la-faya', hasta: 'Langreo, Barredos, Bimenes y Nava', km: '104,8', como: 'vuelta redonda', alto: 'Punto más alto: 652 m' },
  { nombre: 'Santo Emiliano', archivo: 'vuelta-santo-emiliano', hasta: 'Langreo, Mieres y San Tirso', km: '92,4', como: 'vuelta redonda', alto: 'Punto más alto: 517 m' },
  { nombre: 'La Colladiella', archivo: 'vuelta-la-colladiella', hasta: 'San Tirso, Turón y la Camperona', km: '123,8', como: 'vuelta redonda', alto: 'Punto más alto: 838 m' },
  { nombre: 'La Cobertoria', archivo: 'vuelta-la-cobertoria', hasta: 'San Tirso, Pola de Lena y la Mozqueta', km: '152,7', como: 'vuelta redonda', alto: 'Punto más alto: 1.174 m' },
  { nombre: 'La Cubilla', archivo: 'vuelta-la-cubilla', hasta: 'San Tirso, Lena, Campomanes y la Mozqueta', km: '201,2', como: 'vuelta redonda', alto: 'Punto más alto: 1.688 m' },
  { nombre: 'El Gamoniteiru', archivo: 'vuelta-el-gamoniteiru', hasta: 'Pola de Lena, Quirós, Trubia y el Escamplero', km: '180,5', como: 'vuelta redonda', alto: 'Punto más alto: 1.760 m' },
  { nombre: 'El Escamplero', archivo: 'vuelta-el-escamplero', hasta: 'Posada, Trubia, Quirós y la Cobertoria', km: '182,2', como: 'vuelta redonda', alto: 'Punto más alto: 1.173 m' },
  { nombre: 'San Lorenzo', archivo: 'gijon-san-lorenzo', hasta: 'Lugones, Trubia, Caranga y Teverga', km: '199,0', como: 'ida y vuelta', alto: 'Punto más alto: 1.343 m' },
  { nombre: 'El Angliru', archivo: 'vuelta-el-angliru', hasta: 'Mieres, Riosa, el Cordal y la Mozqueta', km: '176,3', como: 'vuelta redonda', alto: 'Punto más alto: 1.570 m' },
  { nombre: 'Avilés', archivo: 'vuelta-aviles', hasta: 'La Campa, La Pola, Lugones y la Miranda', km: '113,5', como: 'vuelta redonda', alto: 'Punto más alto: 396 m' },
  { nombre: 'Pravia', archivo: 'vuelta-pravia', hasta: 'Avilés, Salinas, Pravia y Santullano', km: '103,8', como: 'vuelta por Avilés', alto: 'Punto más alto: 284 m' },
  { nombre: 'Los Lagos', archivo: 'gijon-los-lagos', hasta: 'Nava, Arriondas, Cangas y Covadonga', km: '202,7', como: 'ida y vuelta', alto: 'Punto más alto: 1.124 m' },
  { nombre: 'Bucle de Cangas', archivo: 'bucle-cangas', hasta: 'Sale de Cangas de Onís: Moandi y la Llomena', km: '81,3', como: 'vuelta redonda', alto: 'Punto más alto: 995 m' },
];
