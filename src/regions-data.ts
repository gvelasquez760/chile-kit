// Chile's political-administrative division: 16 regions, 56 provinces, 346 communes.
//
// Codes are the official Códigos Únicos Territoriales (CUT) set by Decreto 1115
// (2018) of the Ministerio del Interior y Seguridad Pública, in force since
// 2018-09-06 (the version that created the Ñuble region). Commune and province
// names, region abbreviations and codes were checked one by one against that
// decree: https://www.bcn.cl/leychile/navegar?idNorma=1123248
//
// Region ids are the ISO 3166-2:CL subdivision suffixes. The record shape
// follows the community dataset juanbrujo/chile-regiones-comunas (MIT).
//
// Ordered north to south, the way Chilean address forms list them.

/** Source shape: a region with its provinces and `[cut, name]` commune tuples. */
export interface RegionSource {
  readonly code: string;
  readonly id: string;
  readonly name: string;
  readonly abbreviation: string;
  readonly romanNumber: string;
  readonly provinces: readonly {
    readonly code: string;
    readonly name: string;
    readonly communes: readonly (readonly [code: string, name: string])[];
  }[];
}

export const REGION_DATA: readonly RegionSource[] = [
  {
    code: "15",
    id: "AP",
    name: "Arica y Parinacota",
    abbreviation: "AyP",
    romanNumber: "XV",
    provinces: [
      {
        code: "151",
        name: "Arica",
        communes: [
          ["15101", "Arica"],
          ["15102", "Camarones"],
        ],
      },
      {
        code: "152",
        name: "Parinacota",
        communes: [
          ["15201", "Putre"],
          ["15202", "General Lagos"],
        ],
      },
    ],
  },
  {
    code: "01",
    id: "TA",
    name: "Tarapacá",
    abbreviation: "TPCA",
    romanNumber: "I",
    provinces: [
      {
        code: "011",
        name: "Iquique",
        communes: [
          ["01101", "Iquique"],
          ["01107", "Alto Hospicio"],
        ],
      },
      {
        code: "014",
        name: "Tamarugal",
        communes: [
          ["01401", "Pozo Almonte"],
          ["01402", "Camiña"],
          ["01403", "Colchane"],
          ["01404", "Huara"],
          ["01405", "Pica"],
        ],
      },
    ],
  },
  {
    code: "02",
    id: "AN",
    name: "Antofagasta",
    abbreviation: "ANTOF",
    romanNumber: "II",
    provinces: [
      {
        code: "021",
        name: "Antofagasta",
        communes: [
          ["02101", "Antofagasta"],
          ["02102", "Mejillones"],
          ["02103", "Sierra Gorda"],
          ["02104", "Taltal"],
        ],
      },
      {
        code: "022",
        name: "El Loa",
        communes: [
          ["02201", "Calama"],
          ["02202", "Ollagüe"],
          ["02203", "San Pedro de Atacama"],
        ],
      },
      {
        code: "023",
        name: "Tocopilla",
        communes: [
          ["02301", "Tocopilla"],
          ["02302", "María Elena"],
        ],
      },
    ],
  },
  {
    code: "03",
    id: "AT",
    name: "Atacama",
    abbreviation: "ATCMA",
    romanNumber: "III",
    provinces: [
      {
        code: "031",
        name: "Copiapó",
        communes: [
          ["03101", "Copiapó"],
          ["03102", "Caldera"],
          ["03103", "Tierra Amarilla"],
        ],
      },
      {
        code: "032",
        name: "Chañaral",
        communes: [
          ["03201", "Chañaral"],
          ["03202", "Diego de Almagro"],
        ],
      },
      {
        code: "033",
        name: "Huasco",
        communes: [
          ["03301", "Vallenar"],
          ["03302", "Alto del Carmen"],
          ["03303", "Freirina"],
          ["03304", "Huasco"],
        ],
      },
    ],
  },
  {
    code: "04",
    id: "CO",
    name: "Coquimbo",
    abbreviation: "COQ",
    romanNumber: "IV",
    provinces: [
      {
        code: "041",
        name: "Elqui",
        communes: [
          ["04101", "La Serena"],
          ["04102", "Coquimbo"],
          ["04103", "Andacollo"],
          ["04104", "La Higuera"],
          ["04105", "Paiguano"],
          ["04106", "Vicuña"],
        ],
      },
      {
        code: "042",
        name: "Choapa",
        communes: [
          ["04201", "Illapel"],
          ["04202", "Canela"],
          ["04203", "Los Vilos"],
          ["04204", "Salamanca"],
        ],
      },
      {
        code: "043",
        name: "Limarí",
        communes: [
          ["04301", "Ovalle"],
          ["04302", "Combarbalá"],
          ["04303", "Monte Patria"],
          ["04304", "Punitaqui"],
          ["04305", "Río Hurtado"],
        ],
      },
    ],
  },
  {
    code: "05",
    id: "VS",
    name: "Valparaíso",
    abbreviation: "VALPO",
    romanNumber: "V",
    provinces: [
      {
        code: "051",
        name: "Valparaíso",
        communes: [
          ["05101", "Valparaíso"],
          ["05102", "Casablanca"],
          ["05103", "Concón"],
          ["05104", "Juan Fernández"],
          ["05105", "Puchuncaví"],
          ["05107", "Quintero"],
          ["05109", "Viña del Mar"],
        ],
      },
      {
        code: "052",
        name: "Isla de Pascua",
        communes: [["05201", "Isla de Pascua"]],
      },
      {
        code: "053",
        name: "Los Andes",
        communes: [
          ["05301", "Los Andes"],
          ["05302", "Calle Larga"],
          ["05303", "Rinconada"],
          ["05304", "San Esteban"],
        ],
      },
      {
        code: "054",
        name: "Petorca",
        communes: [
          ["05401", "La Ligua"],
          ["05402", "Cabildo"],
          ["05403", "Papudo"],
          ["05404", "Petorca"],
          ["05405", "Zapallar"],
        ],
      },
      {
        code: "055",
        name: "Quillota",
        communes: [
          ["05501", "Quillota"],
          ["05502", "Calera"],
          ["05503", "Hijuelas"],
          ["05504", "La Cruz"],
          ["05506", "Nogales"],
        ],
      },
      {
        code: "056",
        name: "San Antonio",
        communes: [
          ["05601", "San Antonio"],
          ["05602", "Algarrobo"],
          ["05603", "Cartagena"],
          ["05604", "El Quisco"],
          ["05605", "El Tabo"],
          ["05606", "Santo Domingo"],
        ],
      },
      {
        code: "057",
        name: "San Felipe de Aconcagua",
        communes: [
          ["05701", "San Felipe"],
          ["05702", "Catemu"],
          ["05703", "Llaillay"],
          ["05704", "Panquehue"],
          ["05705", "Putaendo"],
          ["05706", "Santa María"],
        ],
      },
      {
        code: "058",
        name: "Marga Marga",
        communes: [
          ["05801", "Quilpué"],
          ["05802", "Limache"],
          ["05803", "Olmué"],
          ["05804", "Villa Alemana"],
        ],
      },
    ],
  },
  {
    code: "13",
    id: "RM",
    name: "Metropolitana de Santiago",
    abbreviation: "RM",
    romanNumber: "RM",
    provinces: [
      {
        code: "131",
        name: "Santiago",
        communes: [
          ["13101", "Santiago"],
          ["13102", "Cerrillos"],
          ["13103", "Cerro Navia"],
          ["13104", "Conchalí"],
          ["13105", "El Bosque"],
          ["13106", "Estación Central"],
          ["13107", "Huechuraba"],
          ["13108", "Independencia"],
          ["13109", "La Cisterna"],
          ["13110", "La Florida"],
          ["13111", "La Granja"],
          ["13112", "La Pintana"],
          ["13113", "La Reina"],
          ["13114", "Las Condes"],
          ["13115", "Lo Barnechea"],
          ["13116", "Lo Espejo"],
          ["13117", "Lo Prado"],
          ["13118", "Macul"],
          ["13119", "Maipú"],
          ["13120", "Ñuñoa"],
          ["13121", "Pedro Aguirre Cerda"],
          ["13122", "Peñalolén"],
          ["13123", "Providencia"],
          ["13124", "Pudahuel"],
          ["13125", "Quilicura"],
          ["13126", "Quinta Normal"],
          ["13127", "Recoleta"],
          ["13128", "Renca"],
          ["13129", "San Joaquín"],
          ["13130", "San Miguel"],
          ["13131", "San Ramón"],
          ["13132", "Vitacura"],
        ],
      },
      {
        code: "132",
        name: "Cordillera",
        communes: [
          ["13201", "Puente Alto"],
          ["13202", "Pirque"],
          ["13203", "San José de Maipo"],
        ],
      },
      {
        code: "133",
        name: "Chacabuco",
        communes: [
          ["13301", "Colina"],
          ["13302", "Lampa"],
          ["13303", "Tiltil"],
        ],
      },
      {
        code: "134",
        name: "Maipo",
        communes: [
          ["13401", "San Bernardo"],
          ["13402", "Buin"],
          ["13403", "Calera de Tango"],
          ["13404", "Paine"],
        ],
      },
      {
        code: "135",
        name: "Melipilla",
        communes: [
          ["13501", "Melipilla"],
          ["13502", "Alhué"],
          ["13503", "Curacaví"],
          ["13504", "María Pinto"],
          ["13505", "San Pedro"],
        ],
      },
      {
        code: "136",
        name: "Talagante",
        communes: [
          ["13601", "Talagante"],
          ["13602", "El Monte"],
          ["13603", "Isla de Maipo"],
          ["13604", "Padre Hurtado"],
          ["13605", "Peñaflor"],
        ],
      },
    ],
  },
  {
    code: "06",
    id: "LI",
    name: "Libertador General Bernardo O'Higgins",
    abbreviation: "LGBO",
    romanNumber: "VI",
    provinces: [
      {
        code: "061",
        name: "Cachapoal",
        communes: [
          ["06101", "Rancagua"],
          ["06102", "Codegua"],
          ["06103", "Coinco"],
          ["06104", "Coltauco"],
          ["06105", "Doñihue"],
          ["06106", "Graneros"],
          ["06107", "Las Cabras"],
          ["06108", "Machalí"],
          ["06109", "Malloa"],
          ["06110", "Mostazal"],
          ["06111", "Olivar"],
          ["06112", "Peumo"],
          ["06113", "Pichidegua"],
          ["06114", "Quinta de Tilcoco"],
          ["06115", "Rengo"],
          ["06116", "Requínoa"],
          ["06117", "San Vicente"],
        ],
      },
      {
        code: "062",
        name: "Cardenal Caro",
        communes: [
          ["06201", "Pichilemu"],
          ["06202", "La Estrella"],
          ["06203", "Litueche"],
          ["06204", "Marchihue"],
          ["06205", "Navidad"],
          ["06206", "Paredones"],
        ],
      },
      {
        code: "063",
        name: "Colchagua",
        communes: [
          ["06301", "San Fernando"],
          ["06302", "Chépica"],
          ["06303", "Chimbarongo"],
          ["06304", "Lolol"],
          ["06305", "Nancagua"],
          ["06306", "Palmilla"],
          ["06307", "Peralillo"],
          ["06308", "Placilla"],
          ["06309", "Pumanque"],
          ["06310", "Santa Cruz"],
        ],
      },
    ],
  },
  {
    code: "07",
    id: "ML",
    name: "Maule",
    abbreviation: "MAULE",
    romanNumber: "VII",
    provinces: [
      {
        code: "071",
        name: "Talca",
        communes: [
          ["07101", "Talca"],
          ["07102", "Constitución"],
          ["07103", "Curepto"],
          ["07104", "Empedrado"],
          ["07105", "Maule"],
          ["07106", "Pelarco"],
          ["07107", "Pencahue"],
          ["07108", "Río Claro"],
          ["07109", "San Clemente"],
          ["07110", "San Rafael"],
        ],
      },
      {
        code: "072",
        name: "Cauquenes",
        communes: [
          ["07201", "Cauquenes"],
          ["07202", "Chanco"],
          ["07203", "Pelluhue"],
        ],
      },
      {
        code: "073",
        name: "Curicó",
        communes: [
          ["07301", "Curicó"],
          ["07302", "Hualañé"],
          ["07303", "Licantén"],
          ["07304", "Molina"],
          ["07305", "Rauco"],
          ["07306", "Romeral"],
          ["07307", "Sagrada Familia"],
          ["07308", "Teno"],
          ["07309", "Vichuquén"],
        ],
      },
      {
        code: "074",
        name: "Linares",
        communes: [
          ["07401", "Linares"],
          ["07402", "Colbún"],
          ["07403", "Longaví"],
          ["07404", "Parral"],
          ["07405", "Retiro"],
          ["07406", "San Javier"],
          ["07407", "Villa Alegre"],
          ["07408", "Yerbas Buenas"],
        ],
      },
    ],
  },
  {
    code: "16",
    id: "NB",
    name: "Ñuble",
    abbreviation: "NUBLE",
    romanNumber: "XVI",
    provinces: [
      {
        code: "161",
        name: "Diguillín",
        communes: [
          ["16101", "Chillán"],
          ["16102", "Bulnes"],
          ["16103", "Chillán Viejo"],
          ["16104", "El Carmen"],
          ["16105", "Pemuco"],
          ["16106", "Pinto"],
          ["16107", "Quillón"],
          ["16108", "San Ignacio"],
          ["16109", "Yungay"],
        ],
      },
      {
        code: "162",
        name: "Itata",
        communes: [
          ["16201", "Quirihue"],
          ["16202", "Cobquecura"],
          ["16203", "Coelemu"],
          ["16204", "Ninhue"],
          ["16205", "Portezuelo"],
          ["16206", "Ranquil"],
          ["16207", "Trehuaco"],
        ],
      },
      {
        code: "163",
        name: "Punilla",
        communes: [
          ["16301", "San Carlos"],
          ["16302", "Coihueco"],
          ["16303", "Ñiquén"],
          ["16304", "San Fabián"],
          ["16305", "San Nicolás"],
        ],
      },
    ],
  },
  {
    code: "08",
    id: "BI",
    name: "Biobío",
    abbreviation: "BBIO",
    romanNumber: "VIII",
    provinces: [
      {
        code: "081",
        name: "Concepción",
        communes: [
          ["08101", "Concepción"],
          ["08102", "Coronel"],
          ["08103", "Chiguayante"],
          ["08104", "Florida"],
          ["08105", "Hualqui"],
          ["08106", "Lota"],
          ["08107", "Penco"],
          ["08108", "San Pedro de la Paz"],
          ["08109", "Santa Juana"],
          ["08110", "Talcahuano"],
          ["08111", "Tomé"],
          ["08112", "Hualpén"],
        ],
      },
      {
        code: "082",
        name: "Arauco",
        communes: [
          ["08201", "Lebu"],
          ["08202", "Arauco"],
          ["08203", "Cañete"],
          ["08204", "Contulmo"],
          ["08205", "Curanilahue"],
          ["08206", "Los Álamos"],
          ["08207", "Tirúa"],
        ],
      },
      {
        code: "083",
        name: "Biobío",
        communes: [
          ["08301", "Los Ángeles"],
          ["08302", "Antuco"],
          ["08303", "Cabrero"],
          ["08304", "Laja"],
          ["08305", "Mulchén"],
          ["08306", "Nacimiento"],
          ["08307", "Negrete"],
          ["08308", "Quilaco"],
          ["08309", "Quilleco"],
          ["08310", "San Rosendo"],
          ["08311", "Santa Bárbara"],
          ["08312", "Tucapel"],
          ["08313", "Yumbel"],
          ["08314", "Alto Biobío"],
        ],
      },
    ],
  },
  {
    code: "09",
    id: "AR",
    name: "La Araucanía",
    abbreviation: "ARAUC",
    romanNumber: "IX",
    provinces: [
      {
        code: "091",
        name: "Cautín",
        communes: [
          ["09101", "Temuco"],
          ["09102", "Carahue"],
          ["09103", "Cunco"],
          ["09104", "Curarrehue"],
          ["09105", "Freire"],
          ["09106", "Galvarino"],
          ["09107", "Gorbea"],
          ["09108", "Lautaro"],
          ["09109", "Loncoche"],
          ["09110", "Melipeuco"],
          ["09111", "Nueva Imperial"],
          ["09112", "Padre Las Casas"],
          ["09113", "Perquenco"],
          ["09114", "Pitrufquén"],
          ["09115", "Pucón"],
          ["09116", "Saavedra"],
          ["09117", "Teodoro Schmidt"],
          ["09118", "Toltén"],
          ["09119", "Vilcún"],
          ["09120", "Villarrica"],
          ["09121", "Cholchol"],
        ],
      },
      {
        code: "092",
        name: "Malleco",
        communes: [
          ["09201", "Angol"],
          ["09202", "Collipulli"],
          ["09203", "Curacautín"],
          ["09204", "Ercilla"],
          ["09205", "Lonquimay"],
          ["09206", "Los Sauces"],
          ["09207", "Lumaco"],
          ["09208", "Purén"],
          ["09209", "Renaico"],
          ["09210", "Traiguén"],
          ["09211", "Victoria"],
        ],
      },
    ],
  },
  {
    code: "14",
    id: "LR",
    name: "Los Ríos",
    abbreviation: "RIOS",
    romanNumber: "XIV",
    provinces: [
      {
        code: "141",
        name: "Valdivia",
        communes: [
          ["14101", "Valdivia"],
          ["14102", "Corral"],
          ["14103", "Lanco"],
          ["14104", "Los Lagos"],
          ["14105", "Máfil"],
          ["14106", "Mariquina"],
          ["14107", "Paillaco"],
          ["14108", "Panguipulli"],
        ],
      },
      {
        code: "142",
        name: "Ranco",
        communes: [
          ["14201", "La Unión"],
          ["14202", "Futrono"],
          ["14203", "Lago Ranco"],
          ["14204", "Río Bueno"],
        ],
      },
    ],
  },
  {
    code: "10",
    id: "LL",
    name: "Los Lagos",
    abbreviation: "LAGOS",
    romanNumber: "X",
    provinces: [
      {
        code: "101",
        name: "Llanquihue",
        communes: [
          ["10101", "Puerto Montt"],
          ["10102", "Calbuco"],
          ["10103", "Cochamó"],
          ["10104", "Fresia"],
          ["10105", "Frutillar"],
          ["10106", "Los Muermos"],
          ["10107", "Llanquihue"],
          ["10108", "Maullín"],
          ["10109", "Puerto Varas"],
        ],
      },
      {
        code: "102",
        name: "Chiloé",
        communes: [
          ["10201", "Castro"],
          ["10202", "Ancud"],
          ["10203", "Chonchi"],
          ["10204", "Curaco de Vélez"],
          ["10205", "Dalcahue"],
          ["10206", "Puqueldón"],
          ["10207", "Queilén"],
          ["10208", "Quellón"],
          ["10209", "Quemchi"],
          ["10210", "Quinchao"],
        ],
      },
      {
        code: "103",
        name: "Osorno",
        communes: [
          ["10301", "Osorno"],
          ["10302", "Puerto Octay"],
          ["10303", "Purranque"],
          ["10304", "Puyehue"],
          ["10305", "Río Negro"],
          ["10306", "San Juan de la Costa"],
          ["10307", "San Pablo"],
        ],
      },
      {
        code: "104",
        name: "Palena",
        communes: [
          ["10401", "Chaitén"],
          ["10402", "Futaleufú"],
          ["10403", "Hualaihué"],
          ["10404", "Palena"],
        ],
      },
    ],
  },
  {
    code: "11",
    id: "AI",
    name: "Aysén del General Carlos Ibáñez del Campo",
    abbreviation: "AYSEN",
    romanNumber: "XI",
    provinces: [
      {
        code: "111",
        name: "Coyhaique",
        communes: [
          ["11101", "Coyhaique"],
          ["11102", "Lago Verde"],
        ],
      },
      {
        code: "112",
        name: "Aysén",
        communes: [
          ["11201", "Aysén"],
          ["11202", "Cisnes"],
          ["11203", "Guaitecas"],
        ],
      },
      {
        code: "113",
        name: "Capitán Prat",
        communes: [
          ["11301", "Cochrane"],
          ["11302", "O'Higgins"],
          ["11303", "Tortel"],
        ],
      },
      {
        code: "114",
        name: "General Carrera",
        communes: [
          ["11401", "Chile Chico"],
          ["11402", "Río Ibáñez"],
        ],
      },
    ],
  },
  {
    code: "12",
    id: "MA",
    name: "Magallanes y de la Antártica Chilena",
    abbreviation: "MAG",
    romanNumber: "XII",
    provinces: [
      {
        code: "121",
        name: "Magallanes",
        communes: [
          ["12101", "Punta Arenas"],
          ["12102", "Laguna Blanca"],
          ["12103", "Río Verde"],
          ["12104", "San Gregorio"],
        ],
      },
      {
        code: "122",
        name: "Antártica Chilena",
        communes: [
          ["12201", "Cabo de Hornos"],
          ["12202", "Antártica"],
        ],
      },
      {
        code: "123",
        name: "Tierra del Fuego",
        communes: [
          ["12301", "Porvenir"],
          ["12302", "Primavera"],
          ["12303", "Timaukel"],
        ],
      },
      {
        code: "124",
        name: "Última Esperanza",
        communes: [
          ["12401", "Natales"],
          ["12402", "Torres del Paine"],
        ],
      },
    ],
  },
];
