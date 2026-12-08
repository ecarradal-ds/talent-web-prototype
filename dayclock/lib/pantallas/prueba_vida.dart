import 'package:material_ui/material_ui.dart';

import '../camara/camara.dart';
import '../ds/tema.dart';

/// Cuatro fotos con movimiento, antes de dejar checar.
///
/// Una foto sola la engaña cualquiera con una impresión o la pantalla de otro
/// teléfono. Por eso son cuatro, y cada una pide algo distinto: voltear a la
/// izquierda, sonreír, voltear a la derecha y parpadear. Los dos giros no los
/// hace una foto impresa, y la sonrisa y el parpadeo tampoco los hace un video
/// que no sabe qué se le va a pedir ni en qué orden.
///
/// La última es la que se queda: se devuelve al que llamó, que la enseña como
/// evidencia antes de mandarla. En el prototipo no se mide el movimiento de
/// verdad —eso lo hará el servicio de rostro—, pero el flujo y lo que se le
/// pide a la persona ya son los definitivos.
class PantallaPruebaVida extends StatefulWidget {
  const PantallaPruebaVida({super.key});

  @override
  State<PantallaPruebaVida> createState() => _PantallaPruebaVidaState();
}

class _PantallaPruebaVidaState extends State<PantallaPruebaVida> {
  final List<Foto> _fotos = [];

  void _tomada(Foto f) {
    setState(() => _fotos.add(f));
    if (_fotos.length == pasosDeVida.length) {
      // Ya están las cuatro: no la dejamos esperando en una pantalla terminada.
      // Se devuelve la última, que es la que se enseña y se manda.
      Future.delayed(const Duration(milliseconds: 400), () {
        if (mounted) Navigator.of(context).pop(_fotos.last);
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final paso = _fotos.length;
    final termino = paso >= pasosDeVida.length;

    return Scaffold(
      appBar: AppBar(title: const Text('Validación de rostro')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 16, 16, 32),
        children: [
          // Un solo avance para todo el trámite: los cuatro movimientos y, ya
          // en la otra pantalla, la revisión de la evidencia.
          AvancePasos(
            hechos: paso,
            total: pasosDeVida.length,
            etiqueta: termino ? 'Listo' : pasosDeVidaCorto[paso],
          ),
          const SizedBox(height: 16),
          Text(
            termino ? 'Listo, quedó validado' : pasosDeVida[paso],
            style: Theme.of(context).textTheme.titleLarge,
          ),
          const SizedBox(height: 4),
          Text(
            termino ? 'La última es la que se queda como evidencia.' : 'Sostén el teléfono a la altura de tu cara y sigue lo que dice.',
            style: Theme.of(context).textTheme.bodyMedium
                ?.copyWith(color: Ds.textoSuave),
          ),
          const SizedBox(height: 16),
          if (!termino)
            VisorCamara(
              key: ValueKey(paso),
              instruccion: pasosDeVida[paso],
              alTomar: _tomada,
            )
          else
            const Center(
              child: Icon(
                Icons.verified_user_outlined,
                size: 56,
                color: Ds.exito,
              ),
            ),
          const SizedBox(height: 20),
          TiraFotos(_fotos, cuantas: pasosDeVida.length),
          const SizedBox(height: 8),
          Row(
            children: List.generate(pasosDeVidaCorto.length, (i) {
              return Expanded(
                child: Text(
                  pasosDeVidaCorto[i],
                  textAlign: TextAlign.center,
                  style: Theme.of(context).textTheme.bodySmall,
                ),
              );
            }),
          ),
        ],
      ),
    );
  }
}
