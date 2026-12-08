import 'package:material_ui/material_ui.dart';

import '../datos/almacen.dart';
import '../ds/tema.dart';
import 'asistencia.dart';
import 'ayuda.dart';
import 'entrar.dart';
import 'externos.dart';
import 'historial.dart';

/// El marco de DayClock: tres secciones abajo, al alcance del pulgar, y arriba la entrada
/// de RH. Asistencia es lo primero porque es lo que pasa cincuenta veces al día; enrolar,
/// dos veces al mes. El historial no está aquí: es de cada quien, y se abre desde lo suyo.
class PantallaInicio extends StatefulWidget {
  const PantallaInicio({super.key});

  @override
  State<PantallaInicio> createState() => _PantallaInicioState();
}

class _PantallaInicioState extends State<PantallaInicio> {
  int _cual = 0;

  static const _titulos = ['DayClock', 'Personal externo', 'Ayuda'];

  @override
  Widget build(BuildContext context) {
    // El marco también se entera de quién está dentro: el nombre arriba y la salida a la
    // mano son lo que le recuerda a la persona que este aparato no es suyo.
    return AnimatedBuilder(
      animation: Almacen.instancia,
      builder: (context, _) => _marco(context),
    );
  }

  Widget _marco(BuildContext context) {
    final quien = Almacen.instancia.sesion;
    final pantallas = [
      const PantallaAsistencia(),
      const PantallaExternos(),
      const PantallaAyuda(),
    ];

    return Scaffold(
      appBar: AppBar(
        title: Row(
          children: [
            // El carrito de la marca, en chiquito: es la misma casa.
            Container(
              width: 28,
              height: 28,
              decoration: BoxDecoration(
                color: Ds.navy,
                borderRadius: BorderRadius.circular(8),
              ),
              alignment: Alignment.center,
              child: const Icon(Icons.schedule, size: 17, color: Ds.amarillo),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Text(
                quien != null && _cual == 0 ? quien.pila : _titulos[_cual],
                overflow: TextOverflow.ellipsis,
              ),
            ),
          ],
        ),
        // Los iconos de arriba son de Asistencia y de nadie más. En Externos y en
        // Ayuda la barra va pelona: el historial es de quien checa, no del
        // proveedor que viene a dejar mercancía ni de quien está leyendo la ayuda,
        // y enrolar es cosa de RH. Un icono que ahí no sirve, ahí no va.
        actions: _cual != 0
            ? const []
            : [
                // Con sesión abierta, arriba solo cabe lo suyo: su historial. La
                // salida ya no es un botón, porque la sesión se cierra sola al
                // quedar la checada.
                if (quien != null)
                  IconButton(
                    tooltip: 'Mi historial',
                    onPressed: () => Navigator.of(context).push(
                      MaterialPageRoute(
                        builder: (_) => const PantallaMiHistorial(),
                      ),
                    ),
                    icon: const Icon(Icons.history),
                  )
                else
                  IconButton(
                    tooltip: 'Entrar para enrolar',
                    onPressed: () => Navigator.of(context).push(
                      MaterialPageRoute(builder: (_) => const PantallaEntrar()),
                    ),
                    icon: const Icon(Icons.person_add_alt_1_outlined),
                  ),
              ],
      ),
      body: SafeArea(child: pantallas[_cual]),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _cual,
        onDestinationSelected: (i) => setState(() => _cual = i),
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.fingerprint),
            selectedIcon: Icon(Icons.fingerprint),
            label: 'Asistencia',
          ),
          NavigationDestination(
            icon: Icon(Icons.badge_outlined),
            selectedIcon: Icon(Icons.badge),
            label: 'Externos',
          ),
          NavigationDestination(
            icon: Icon(Icons.help_outline),
            selectedIcon: Icon(Icons.help),
            label: 'Ayuda',
          ),
        ],
      ),
    );
  }
}
