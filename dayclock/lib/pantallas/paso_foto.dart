import 'package:material_ui/material_ui.dart';

import '../camara/camara.dart';
import '../ds/tema.dart';
import 'tomar_foto.dart';

/// Una foto del externo: el botón para tomarla y lo que quedó, sin tarjeta alrededor.
class PasoFoto extends StatelessWidget {
  const PasoFoto({
    super.key,
    required this.titulo,
    required this.foto,
    required this.guia,
    required this.frontal,
    required this.alTomar,
    required this.alBorrar,
    this.ayuda,
  });

  final String titulo;
  final String? ayuda;
  final Foto? foto;
  final GuiaVisor guia;
  final bool frontal;
  final void Function(Foto) alTomar;
  final VoidCallback alBorrar;

  /// La cámara se abre encima de todo: mientras dura, no hay barra que picar.
  Future<void> _abrirCamara(BuildContext context) async {
    final f = await Navigator.of(context).push<Foto>(
      MaterialPageRoute(
        builder: (_) => PantallaTomarFoto(
          titulo: titulo,
          ayuda: ayuda,
          frontal: frontal,
          guia: guia,
        ),
      ),
    );
    if (f != null) alTomar(f);
  }

  @override
  Widget build(BuildContext context) {
    final f = foto;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            Icon(
              f == null ? Icons.photo_camera_outlined : Icons.check_circle,
              size: 20,
              color: f == null ? Ds.textoSuave : Ds.exito,
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(titulo, style: Theme.of(context).textTheme.titleMedium),
                  if (ayuda != null)
                    Text(ayuda!, style: Theme.of(context).textTheme.bodySmall),
                ],
              ),
            ),
          ],
        ),
        const SizedBox(height: 10),
        if (f != null) ...[
          VistaFoto(f, alto: 180),
          const SizedBox(height: 10),
          OutlinedButton.icon(
            onPressed: alBorrar,
            icon: const Icon(Icons.replay),
            label: const Text('Repetir'),
          ),
        ] else
          OutlinedButton.icon(
            onPressed: () => _abrirCamara(context),
            icon: const Icon(Icons.photo_camera_outlined),
            label: const Text('Tomar la foto'),
          ),
      ],
    );
  }
}
