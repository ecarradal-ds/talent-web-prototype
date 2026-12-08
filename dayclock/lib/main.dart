import 'package:material_ui/material_ui.dart';

import 'camara/camara.dart';
import 'ds/tema.dart';
import 'pantallas/inicio.dart';

/// DayClock: la asistencia de Daystore, con el mismo design system que Chamba
/// y que la app de RH. Mismos colores, mismos radios, misma tipografía.
Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  // Preguntar por las cámaras una vez, al arrancar: así el visor abre de
  // inmediato cuando alguien está esperando en la puerta.
  await Camara.preparar();
  runApp(const DayClock());
}

class DayClock extends StatelessWidget {
  const DayClock({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'DayClock',
      debugShowCheckedModeBanner: false,
      theme: temaDayStore(),
      darkTheme: temaDayStore(brillo: Brightness.dark),
      // Sigue al teléfono: en la sede de noche, oscuro; de día, claro.
      themeMode: ThemeMode.system,
      home: const PantallaInicio(),
    );
  }
}
