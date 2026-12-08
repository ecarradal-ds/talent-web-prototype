import 'package:flutter_test/flutter_test.dart';

import 'package:dayclock/datos/almacen.dart';
import 'package:dayclock/datos/modelos.dart';
import 'package:dayclock/main.dart';

void main() {
  testWidgets('La app abre en Asistencia y pide el ID de empleado', (
    tester,
  ) async {
    await tester.pumpWidget(const DayClock());
    // Que se entienda a qué vino: a tomar su asistencia.
    expect(find.text('Asistencia'), findsWidgets);
    expect(find.text('Ingresa tu ID de empleado'), findsWidgets);
    // El aparato lo usan todos: lo primero es decir quién eres.
    expect(find.text('Ingresar'), findsOneWidget);
  });

  test('El 1234 es el único que viene enrolado', () {
    expect(Almacen.instancia.porNumero('1234'), isNotNull);
    expect(Almacen.instancia.porNumero('10877'), isNull);
  });

  test('A la primera toca entrada; después de entrar, toca salida', () {
    final a = Almacen.instancia;
    expect(a.queSigue('1234'), Tipo.entrada);

    a.registrar(
      Registro(
        quien: '1234',
        tipo: Tipo.entrada,
        cuando: DateTime.now(),
        sucursal: 'ALMACEN DS · Azcapotzalco',
      ),
    );
    expect(a.queSigue('1234'), Tipo.salida);
  });

  test('La salida del externo se cierra con la sede de la última entrada', () {
    final a = Almacen.instancia;
    expect(a.ultimaSedeExterna(), isNull);

    a.registrar(
      Registro(
        quien: 'Personal externo',
        tipo: Tipo.entrada,
        cuando: DateTime.now(),
        sucursal: 'COACALCO',
        externo: true,
      ),
    );
    expect(a.ultimaSedeExterna(), 'COACALCO');
  });

  test('El buscador de sucursales ignora acentos y mayúsculas', () {
    expect(buscarSucursales('AZCA').single.id, 'almacen-ds');
    expect(buscarSucursales('gustavo a. madero').single.id, 'la-raza');
    expect(buscarSucursales('nada de esto'), isEmpty);
    expect(buscarSucursales('').length, sucursales.length);
  });
}
