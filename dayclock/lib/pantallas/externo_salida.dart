import 'package:material_ui/material_ui.dart';

import '../camara/camara.dart';
import '../datos/almacen.dart';
import '../datos/modelos.dart';
import '../ds/componentes.dart';
import '../ds/tema.dart';
import 'externos.dart';
import 'paso_foto.dart';

/// La salida de un externo: una foto y ya. Todo lo demás lo dejó al entrar.
class PantallaExternoSalida extends StatefulWidget {
  const PantallaExternoSalida({super.key});

  @override
  State<PantallaExternoSalida> createState() => _PantallaExternoSalidaState();
}

class _PantallaExternoSalidaState extends State<PantallaExternoSalida> {
  Foto? _rostro;
  bool _enviando = false;

  Future<void> _registrar(Foto foto) async {
    setState(() {
      _rostro = foto;
      _enviando = true;
    });
    await Future<void>.delayed(const Duration(milliseconds: 600));
    final cuando = DateTime.now();
    // La sede es la de la última entrada de externo en este aparato: aquí ya no se
    // pregunta nada.
    final sede = Almacen.instancia.ultimaSedeExterna();
    Almacen.instancia.registrar(
      Registro(
        quien: 'Personal externo',
        tipo: Tipo.salida,
        cuando: cuando,
        sucursal: sede ?? '—',
        foto: foto.ruta,
        externo: true,
      ),
    );
    if (!mounted) return;
    await avisarRegistrado(
      context,
      tipo: Tipo.salida,
      sede: sede,
      cuando: cuando,
    );
    if (mounted) Navigator.of(context).pop();
  }

  @override
  Widget build(BuildContext context) {
    final sede = Almacen.instancia.ultimaSedeExterna();

    return Scaffold(
      appBar: AppBar(
        title: const Text('Salida'),
        actions: const [
          AyudaDePantalla(
            titulo: 'Tu salida',
            texto:
                'Toma una foto de tu rostro y con eso queda registrada tu salida. No hay '
                'botón que apretar después ni nada más que llenar.\n\n'
                'La sucursal y tu INE se toman de la entrada que ya dejaste.',
          ),
        ],
      ),
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.fromLTRB(16, 16, 16, 32),
          children: [
            Text(
              'Toma tu foto y listo: con eso queda registrada tu salida.',
              style: Theme.of(context).textTheme.bodyMedium
                  ?.copyWith(color: Ds.textoSuave),
            ),
            if (sede != null) ...[
              const SizedBox(height: 14),
              DatoDs(
                icono: Icons.place_outlined,
                etiqueta: 'Sucursal',
                valor: sede,
              ),
            ],
            const SizedBox(height: 16),
            if (_enviando)
              const AvisoDs(
                'Registrando tu salida…',
                icono: Icons.logout,
                color: Ds.info,
              )
            else
              PasoFoto(
                titulo: 'Tu rostro',
                foto: _rostro,
                guia: GuiaVisor.rostro,
                frontal: true,
                alTomar: _registrar,
                alBorrar: () => setState(() => _rostro = null),
              ),
          ],
        ),
      ),
    );
  }
}
