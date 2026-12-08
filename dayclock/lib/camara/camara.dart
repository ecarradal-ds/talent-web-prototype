import 'dart:io';

import 'package:camera/camera.dart';
import 'package:material_ui/material_ui.dart';

import '../ds/tema.dart';

/// La cámara del teléfono, con una salida honesta cuando no hay.
///
/// En el simulador y en una computadora no hay cámara: ahí el visor lo dice y
/// la foto es de mentiras, marcada como tal. Preferimos eso a que la demo se
/// caiga, y a que alguien crea que ya se está comparando una cara de verdad.
class Camara {
  static List<CameraDescription> _lista = const [];

  static Future<void> preparar() async {
    try {
      _lista = await availableCameras();
    } catch (_) {
      _lista = const [];
    }
  }

  static bool get hay => _lista.isNotEmpty;

  /// La de enfrente: esto es un selfie en la puerta, no una foto de paisaje.
  static CameraDescription get frontal => _lista.firstWhere(
    (c) => c.lensDirection == CameraLensDirection.front,
    orElse: () => _lista.first,
  );

  static CameraDescription get trasera => _lista.firstWhere(
    (c) => c.lensDirection == CameraLensDirection.back,
    orElse: () => _lista.first,
  );
}

/// Una foto tomada: su archivo si lo hay, y si fue simulada.
class Foto {
  const Foto(this.ruta, {this.simulada = false});
  final String ruta;
  final bool simulada;
}

/// El visor y su botón. Quien lo usa solo recibe la foto; de la cámara, los
/// permisos y el modo sin cámara se encarga esto.
class VisorCamara extends StatefulWidget {
  const VisorCamara({
    super.key,
    required this.alTomar,
    this.frontal = true,
    this.instruccion,
    this.guia = GuiaVisor.rostro,
  });

  final void Function(Foto) alTomar;
  final bool frontal;

  /// Lo que tiene que hacer antes de disparar: mirar al frente, voltear…
  final String? instruccion;
  final GuiaVisor guia;

  @override
  State<VisorCamara> createState() => _VisorCamaraState();
}

/// Qué silueta se dibuja encima: una cara o la hoja de la credencial.
enum GuiaVisor { rostro, credencial }

class _VisorCamaraState extends State<VisorCamara> {
  CameraController? _control;
  bool _listo = false;
  bool _tomando = false;

  @override
  void initState() {
    super.initState();
    _prender();
  }

  Future<void> _prender() async {
    if (!Camara.hay) {
      setState(() => _listo = true);
      return;
    }
    final c = CameraController(
      widget.frontal ? Camara.frontal : Camara.trasera,
      ResolutionPreset.medium,
      enableAudio: false,
    );
    try {
      await c.initialize();
      if (!mounted) return;
      setState(() {
        _control = c;
        _listo = true;
      });
    } catch (_) {
      // Sin permiso o sin cámara: se sigue en modo prototipo, pero dicho.
      if (mounted) setState(() => _listo = true);
    }
  }

  @override
  void dispose() {
    _control?.dispose();
    super.dispose();
  }

  Future<void> _disparar() async {
    if (_tomando) return;
    setState(() => _tomando = true);
    final c = _control;
    if (c != null && c.value.isInitialized) {
      try {
        final x = await c.takePicture();
        widget.alTomar(Foto(x.path));
      } catch (_) {
        widget.alTomar(
          Foto(
            'simulada-${DateTime.now().millisecondsSinceEpoch}',
            simulada: true,
          ),
        );
      }
    } else {
      // Sin cámara la foto es un sello de tiempo: sirve para seguir el flujo.
      await Future<void>.delayed(const Duration(milliseconds: 350));
      widget.alTomar(
        Foto(
          'simulada-${DateTime.now().millisecondsSinceEpoch}',
          simulada: true,
        ),
      );
    }
    if (mounted) setState(() => _tomando = false);
  }

  @override
  Widget build(BuildContext context) {
    final c = _control;
    return Column(
      children: [
        AspectRatio(
          aspectRatio: 3 / 4,
          child: ClipRRect(
            borderRadius: BorderRadius.circular(Ds.rTarjeta),
            child: Stack(
              fit: StackFit.expand,
              children: [
                if (c != null && c.value.isInitialized)
                  FittedBox(
                    fit: BoxFit.cover,
                    child: SizedBox(
                      width: c.value.previewSize?.height ?? 300,
                      height: c.value.previewSize?.width ?? 400,
                      child: CameraPreview(c),
                    ),
                  )
                else
                  Container(
                    color: Ds.navy,
                    alignment: Alignment.center,
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(
                          _listo
                              ? Icons.no_photography_outlined
                              : Icons.hourglass_empty,
                          size: 40,
                          color: Colors.white70,
                        ),
                        const SizedBox(height: 10),
                        Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 24),
                          child: Text(
                            _listo
                                ? 'Prototipo: este aparato no tiene cámara. La foto se simula.'
                                : 'Prendiendo la cámara…',
                            textAlign: TextAlign.center,
                            style: const TextStyle(
                              color: Colors.white70,
                              fontSize: 14,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                // La guía: encuadra sin tener que explicarlo con palabras.
                IgnorePointer(child: CustomPaint(painter: _Guia(widget.guia))),
                if (widget.instruccion != null)
                  Positioned(
                    left: 12,
                    right: 12,
                    bottom: 12,
                    child: Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 14,
                        vertical: 10,
                      ),
                      decoration: BoxDecoration(
                        color: Colors.black.withValues(alpha: 0.65),
                        borderRadius: BorderRadius.circular(Ds.rControl),
                      ),
                      child: Text(
                        widget.instruccion!,
                        textAlign: TextAlign.center,
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 16,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ),
                  ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 16),
        FilledButton.icon(
          onPressed: _tomando ? null : _disparar,
          icon: _tomando
              ? const SizedBox(
                  width: 18,
                  height: 18,
                  child: CircularProgressIndicator(
                    strokeWidth: 2,
                    color: Colors.white,
                  ),
                )
              : const Icon(Icons.camera_alt_outlined),
          label: Text(_tomando ? 'Tomando…' : 'Tomar la foto'),
        ),
      ],
    );
  }
}

class _Guia extends CustomPainter {
  _Guia(this.cual);
  final GuiaVisor cual;

  @override
  void paint(Canvas canvas, Size size) {
    final pincel = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 3
      ..color = Colors.white.withValues(alpha: 0.75);

    if (cual == GuiaVisor.rostro) {
      canvas.drawOval(
        Rect.fromCenter(
          center: Offset(size.width / 2, size.height * 0.46),
          width: size.width * 0.62,
          height: size.height * 0.56,
        ),
        pincel,
      );
    } else {
      final r = RRect.fromRectAndRadius(
        Rect.fromCenter(
          center: Offset(size.width / 2, size.height / 2),
          width: size.width * 0.86,
          height: size.width * 0.86 * 0.63,
        ),
        const Radius.circular(10),
      );
      canvas.drawRRect(r, pincel);
    }
  }

  @override
  bool shouldRepaint(covariant _Guia old) => old.cual != cual;
}

/// La foto ya tomada, para revisarla antes de mandarla.
class VistaFoto extends StatelessWidget {
  const VistaFoto(this.foto, {super.key, this.alto = 220});

  final Foto foto;
  final double alto;

  @override
  Widget build(BuildContext context) {
    final existe = !foto.simulada && File(foto.ruta).existsSync();
    return ClipRRect(
      borderRadius: BorderRadius.circular(Ds.rTarjeta),
      child: SizedBox(
        height: alto,
        width: double.infinity,
        child: existe
            ? Image.file(File(foto.ruta), fit: BoxFit.cover)
            : Container(
                color: Ds.superficie2,
                alignment: Alignment.center,
                child: const Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(
                      Icons.photo_camera_outlined,
                      size: 32,
                      color: Ds.textoSuave,
                    ),
                    SizedBox(height: 8),
                    Text(
                      'Foto simulada',
                      style: TextStyle(color: Ds.textoSuave),
                    ),
                  ],
                ),
              ),
      ),
    );
  }
}

/// Las tres fotos del enrolamiento y las de la prueba de vida, en chiquito.
class TiraFotos extends StatelessWidget {
  const TiraFotos(this.fotos, {super.key, this.cuantas = 3});

  final List<Foto> fotos;
  final int cuantas;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: List.generate(cuantas, (i) {
        final lista = fotos.length > i;
        return Expanded(
          child: Padding(
            padding: EdgeInsets.only(right: i == cuantas - 1 ? 0 : 8),
            child: AspectRatio(
              aspectRatio: 3 / 4,
              child: lista
                  ? Stack(
                      fit: StackFit.expand,
                      children: [
                        VistaFoto(fotos[i], alto: 999),
                        const Positioned(
                          right: 6,
                          top: 6,
                          child: Icon(
                            Icons.check_circle,
                            color: Ds.exito,
                            size: 20,
                          ),
                        ),
                      ],
                    )
                  : DottedPlaceholder(numero: i + 1),
            ),
          ),
        );
      }),
    );
  }
}

/// El hueco de una foto que todavía no está.
class DottedPlaceholder extends StatelessWidget {
  const DottedPlaceholder({super.key, required this.numero});
  final int numero;

  @override
  Widget build(BuildContext context) {
    final oscuro = Theme.of(context).brightness == Brightness.dark;
    return Container(
      decoration: BoxDecoration(
        color: oscuro ? Ds.superficie2Osc : Ds.superficie2,
        borderRadius: BorderRadius.circular(Ds.rControl),
        border: Border.all(color: oscuro ? Ds.bordeOsc : Ds.borde),
      ),
      alignment: Alignment.center,
      child: Text('$numero', style: Theme.of(context).textTheme.bodySmall),
    );
  }
}

/// Lo que se le pide hacer en cada una de las tres fotos. El movimiento es lo
/// que separa a una persona de una foto impresa: por eso no son tres iguales.
const pasosDeVida = <String>[
  'Voltea despacio a tu izquierda',
  'Sonríe a la cámara',
  'Voltea despacio a tu derecha',
  'Parpadea dos veces',
];

/// Dicho corto, para el renglón de abajo de cada paso.
const pasosDeVidaCorto = <String>[
  'A la izquierda',
  'Sonríe',
  'A la derecha',
  'Parpadea',
];

/// Avance de la prueba de vida: 1 de 4, 2 de 4…
class AvancePasos extends StatelessWidget {
  const AvancePasos({
    super.key,
    required this.hechos,
    required this.total,
    this.etiqueta,
  });
  final int hechos;
  final int total;

  /// Qué se está haciendo en este paso, al lado de la cuenta.
  final String? etiqueta;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          etiqueta == null
              ? '$hechos de $total'
              : '$hechos de $total · $etiqueta',
          style: Theme.of(context).textTheme.bodySmall,
        ),
        const SizedBox(height: 6),
        ClipRRect(
          borderRadius: BorderRadius.circular(999),
          child: LinearProgressIndicator(
            value: total == 0 ? 0 : hechos / total,
            minHeight: 8,
            backgroundColor: Ds.borde,
          ),
        ),
      ],
    );
  }
}
