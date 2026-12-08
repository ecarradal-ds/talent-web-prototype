/// Lo que mueve la app: quién es, a qué hora llegó y con qué foto lo probó.
library;

enum Tipo { entrada, salida }

extension TipoDicho on Tipo {
  String get texto => this == Tipo.entrada ? 'Entrada' : 'Salida';
  String get verbo => this == Tipo.entrada
      ? 'Vas a registrar tu entrada'
      : 'Vas a registrar tu salida';
}

/// Alguien de la casa, enrolado por RH con su número y tres fotos de su cara.
class Empleado {
  Empleado({
    required this.numero,
    required this.nombre,
    required this.sucursal,
    required this.puesto,
    required this.departamento,
    this.fotos = const [],
  });

  /// Su número de empleado: es lo único que teclea en la puerta.
  final String numero;
  final String nombre;
  final String sucursal;
  final String puesto;

  /// De qué área es. En la puerta dice más que el puesto: quien checa se
  /// reconoce antes en «Reparto» que en el nombre largo de su puesto.
  final String departamento;

  /// Las tres del enrolamiento. Son contra las que se compara después.
  final List<String> fotos;

  /// Su nombre de pila, para saludarla sin apellidos en la barra de arriba.
  String get pila => nombre.trim().split(RegExp(r'\s+')).take(2).join(' ');

  String get iniciales => nombre
      .trim()
      .split(RegExp(r'\s+'))
      .take(2)
      .map((p) => p.isEmpty ? '' : p[0].toUpperCase())
      .join();
}

/// Una checada. La foto no es adorno: es la prueba de que fue esa persona.
class Registro {
  Registro({
    required this.quien,
    required this.tipo,
    required this.cuando,
    required this.sucursal,
    this.coordenadas,
    this.foto,
    this.externo = false,
    this.ine,
  });

  final String quien;
  final Tipo tipo;
  final DateTime cuando;
  final String sucursal;

  /// Dónde se tomó, tal como se sella en la evidencia.
  final String? coordenadas;
  final String? foto;

  /// Personal externo: no tiene número ni enrolamiento, por eso deja su INE.
  final bool externo;
  final String? ine;
}

/// Un turno de una sucursal, para decirle al externo a qué hora se entra.
class Turno {
  const Turno(this.nombre, this.entrada, this.salida);
  final String nombre;
  final String entrada;
  final String salida;
}

class Sucursal {
  const Sucursal(this.id, this.nombre, this.turnos, this.coordenadas);
  final String id;
  final String nombre;
  final List<Turno> turnos;

  /// Dónde está, para sellar la checada con el lugar. En el prototipo son las
  /// de la sede: el teléfono vive clavado en la puerta y no se mueve, así que
  /// mientras no haya GPS sellamos con las de su sucursal.
  final String coordenadas;
}

/// Las sedes del catálogo, con sus horarios. Mismos nombres que en la app de RH.
const sucursales = <Sucursal>[
  Sucursal('almacen-ds', 'ALMACEN DS · Azcapotzalco', [
    Turno('Matutino', '07:00', '15:00'),
    Turno('Vespertino', '15:00', '23:00'),
  ], '19.4850, -99.1836'),
  Sucursal('coacalco', 'COACALCO', [
    Turno('Matutino', '06:00', '14:00'),
    Turno('Mixto', '14:00', '22:00'),
  ], '19.6303, -99.0942'),
  Sucursal('toreo', 'TOREO · Naucalpan', [
    Turno('Matutino', '08:00', '16:00'),
  ], '19.4573, -99.2186'),
  Sucursal('la-raza', 'LA RAZA · Gustavo A. Madero', [
    Turno('Matutino', '07:30', '15:30'),
    Turno('Nocturno', '22:00', '06:00'),
  ], '19.4697, -99.1413'),
  Sucursal('iztapalapa', 'IZTAPALAPA · Central de Abasto', [
    Turno('Matutino', '05:00', '13:00'),
    Turno('Vespertino', '13:00', '21:00'),
  ], '19.3733, -99.0869'),
  Sucursal('ecatepec', 'ECATEPEC · Las Américas', [
    Turno('Matutino', '07:00', '15:00'),
  ], '19.5920, -99.0471'),
  Sucursal('tlalnepantla', 'TLALNEPANTLA · San Lucas', [
    Turno('Matutino', '06:30', '14:30'),
    Turno('Mixto', '14:30', '22:30'),
  ], '19.5405, -99.1950'),
  Sucursal('polanco', 'POLANCO · Miguel Hidalgo', [
    Turno('Matutino', '08:00', '16:00'),
  ], '19.4336, -99.1908'),
];

/// Las coordenadas de una sede, buscándola por su nombre. Sin sede conocida no
/// inventamos un punto: mejor un guion que un lugar que no es.
String coordenadasDe(String nombre) {
  for (final s in sucursales) {
    if (s.nombre == nombre) return s.coordenadas;
  }
  return '—';
}

/// Sucursales cuyo nombre contiene lo que escribió, sin acentos ni mayúsculas de por medio.
List<Sucursal> buscarSucursales(String texto) {
  final q = _plano(texto);
  if (q.isEmpty) return sucursales;
  return sucursales.where((s) => _plano(s.nombre).contains(q)).toList();
}

String _plano(String s) {
  var t = s.toLowerCase().trim();
  const con = 'áéíóúüñ';
  const sin = 'aeiouun';
  for (var i = 0; i < con.length; i++) {
    t = t.replaceAll(con[i], sin[i]);
  }
  return t;
}
