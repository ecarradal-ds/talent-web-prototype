import 'package:flutter/foundation.dart';

import 'modelos.dart';

/// Todo lo que la app sabe, en memoria. En el prototipo no hay servidor: sin
/// esto, enrolar a alguien no dejaría rastro y el historial saldría vacío.
/// El día que exista el backend, lo único que cambia es de dónde salen estos
/// datos; las pantallas no se enteran.
class Almacen extends ChangeNotifier {
  Almacen._() {
    // El único que viene enrolado, para poder probar la checada sin enrolar primero.
    // Su número es 1234 porque en una demo se teclea de memoria y en voz alta; el
    // resto de los números no entran hasta que alguien los enrole.
    empleados.add(
      Empleado(
        numero: '1234',
        nombre: 'Miguel Ángel Flores Díaz',
        sucursal: 'ALMACEN DS · Azcapotzalco',
        puesto: 'Operador de reparto',
        departamento: 'Reparto',
        fotos: const ['izquierda', 'sonrisa', 'derecha', 'parpadeo'],
      ),
    );
  }

  static final Almacen instancia = Almacen._();

  final List<Empleado> empleados = [];
  final List<Registro> registros = [];

  /// Quién entró a enrolar. Sin esto, enrolar queda abierto a cualquiera.
  String? usuarioRh;

  /*
   * Este teléfono no es de nadie: vive en la puerta de la sede y por él pasan todos. Por eso
   * hay una sesión corta —la de quien acaba de teclear su número— y se cierra en cuanto
   * termina: lo que ve en la pantalla es suyo, no de quien checó antes.
   */
  Empleado? sesion;

  void entrarEmpleado(Empleado e) {
    sesion = e;
    notifyListeners();
  }

  void salirEmpleado() {
    sesion = null;
    notifyListeners();
  }

  /// Las checadas de una sola persona, de la más nueva a la más vieja.
  List<Registro> suyas(String numero) => registros
      .where((r) => !r.externo && r.quien == numero)
      .toList()
      .reversed
      .toList();

  Empleado? porNumero(String numero) {
    final limpio = numero.trim();
    for (final e in empleados) {
      if (e.numero == limpio) return e;
    }
    return null;
  }

  /// Lo que le toca: si su última checada fue entrada, ahora va la salida.
  Tipo queSigue(String numero) {
    for (final r in registros.reversed) {
      if (r.quien == numero || r.quien == porNumero(numero)?.nombre) {
        return r.tipo == Tipo.entrada ? Tipo.salida : Tipo.entrada;
      }
    }
    return Tipo.entrada;
  }

  /// Igual para el externo, pero su llave es su nombre: no tiene número.
  /// La sede de la última entrada de externo en este aparato: con ella se cierra la salida,
  /// que ya no pregunta sucursal.
  String? ultimaSedeExterna() {
    for (final r in registros.reversed) {
      if (r.externo && r.tipo == Tipo.entrada) return r.sucursal;
    }
    return null;
  }

  void enrolar(Empleado e) {
    empleados.removeWhere((x) => x.numero == e.numero);
    empleados.add(e);
    notifyListeners();
  }

  void registrar(Registro r) {
    registros.add(r);
    notifyListeners();
  }

  void entrarRh(String usuario) {
    usuarioRh = usuario;
    notifyListeners();
  }

  void salirRh() {
    usuarioRh = null;
    notifyListeners();
  }
}
