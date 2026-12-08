import 'package:material_ui/material_ui.dart';

import '../camara/camara.dart';
import '../ds/tema.dart';

/// La cámara, en su propia pantalla y sin nada alrededor.
///
/// Mientras alguien se está tomando la foto no hay a dónde más ir: la barra de abajo
/// estorba y se puede picar sin querer con el teléfono pegado a la cara. Por eso esto se
/// empuja encima de todo y solo se sale al tomar la foto o con la flecha de regreso.
///
/// Devuelve la [Foto], o `null` si se arrepintió.
class PantallaTomarFoto extends StatelessWidget {
  const PantallaTomarFoto({
    super.key,
    required this.titulo,
    this.ayuda,
    this.frontal = true,
    this.guia = GuiaVisor.rostro,
  });

  final String titulo;
  final String? ayuda;
  final bool frontal;
  final GuiaVisor guia;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(titulo)),
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.fromLTRB(16, 16, 16, 32),
          children: [
            if (ayuda != null) ...[
              Text(
                ayuda!,
                style: Theme.of(context).textTheme.bodyMedium
                    ?.copyWith(color: Ds.textoSuave),
              ),
              const SizedBox(height: 16),
            ],
            VisorCamara(
              frontal: frontal,
              guia: guia,
              alTomar: (foto) => Navigator.of(context).pop(foto),
            ),
          ],
        ),
      ),
    );
  }
}
