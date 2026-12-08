import 'package:material_ui/material_ui.dart';

import 'tema.dart';

Color _suave(BuildContext c) => Theme.of(c).brightness == Brightness.dark
    ? Ds.textoSuaveOsc
    : Ds.textoSuave;

/// Tarjeta del design system: superficie, borde de 1px y radio de 16.
class TarjetaDs extends StatelessWidget {
  const TarjetaDs({
    super.key,
    required this.hijo,
    this.padding = 16,
    this.acento = false,
  });

  final Widget hijo;
  final double padding;

  /// La variante de acento, para lo que la persona tiene que hacer ahora.
  final bool acento;

  @override
  Widget build(BuildContext context) {
    final oscuro = Theme.of(context).brightness == Brightness.dark;
    return Container(
      width: double.infinity,
      padding: EdgeInsets.all(padding),
      decoration: BoxDecoration(
        color: acento
            ? (oscuro
                  ? Ds.primarioOsc.withValues(alpha: 0.10)
                  : const Color(0xFFEFF6FF))
            : (oscuro ? Ds.superficieOsc : Ds.superficie),
        borderRadius: BorderRadius.circular(Ds.rTarjeta),
        border: Border.all(
          color: acento
              ? (oscuro
                    ? Ds.primarioOsc.withValues(alpha: 0.40)
                    : const Color(0xFFBFDBFE))
              : (oscuro ? Ds.bordeOsc : Ds.borde),
        ),
      ),
      child: hijo,
    );
  }
}

/// Estado dicho con palabra y color, nunca solo con color.
class EtiquetaDs extends StatelessWidget {
  const EtiquetaDs(this.texto, {super.key, this.color = Ds.info, this.icono});

  final String texto;
  final Color color;
  final IconData? icono;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.12),
        borderRadius: BorderRadius.circular(999),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          if (icono != null) ...[
            Icon(icono, size: 14, color: color),
            const SizedBox(width: 6),
          ],
          Text(
            texto,
            style: TextStyle(
              fontSize: 13,
              fontWeight: FontWeight.w600,
              color: color,
            ),
          ),
        ],
      ),
    );
  }
}

/// Aviso: lo que hay que leer antes de seguir, con su icono y su palabra.
class AvisoDs extends StatelessWidget {
  const AvisoDs(
    this.texto, {
    super.key,
    this.color = Ds.aviso,
    this.icono = Icons.info_outline,
  });

  final String texto;
  final Color color;
  final IconData icono;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.10),
        borderRadius: BorderRadius.circular(Ds.rControl),
        border: Border.all(color: color.withValues(alpha: 0.35)),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icono, size: 20, color: color),
          const SizedBox(width: 10),
          Expanded(
            child: Text(texto, style: Theme.of(context).textTheme.bodyMedium),
          ),
        ],
      ),
    );
  }
}

/// La cara de quien checa, o sus iniciales mientras no hay foto.
class AvatarDs extends StatelessWidget {
  const AvatarDs(this.iniciales, {super.key, this.tamano = 56});

  final String iniciales;
  final double tamano;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: tamano,
      height: tamano,
      alignment: Alignment.center,
      decoration: const BoxDecoration(color: Ds.navy, shape: BoxShape.circle),
      child: Text(
        iniciales,
        style: TextStyle(
          color: Colors.white,
          fontSize: tamano * 0.34,
          fontWeight: FontWeight.w700,
        ),
      ),
    );
  }
}

/// Renglón de dato: la etiqueta chiquita arriba y el valor abajo.
class DatoDs extends StatelessWidget {
  const DatoDs({
    super.key,
    required this.etiqueta,
    required this.valor,
    this.icono,
  });

  final String etiqueta;
  final String valor;
  final IconData? icono;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (icono != null) ...[
            Icon(icono, size: 20, color: _suave(context)),
            const SizedBox(width: 12),
          ],
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(etiqueta, style: Theme.of(context).textTheme.bodySmall),
                const SizedBox(height: 2),
                Text(valor, style: Theme.of(context).textTheme.bodyLarge),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// Título de pantalla con su línea de apoyo: la misma jerarquía que en la web.
class TituloDs extends StatelessWidget {
  const TituloDs(this.titulo, {super.key, this.apoyo});

  final String titulo;
  final String? apoyo;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(titulo, style: Theme.of(context).textTheme.headlineSmall),
        if (apoyo != null) ...[
          const SizedBox(height: 4),
          Text(
            apoyo!,
            style: Theme.of(context).textTheme.bodyMedium
                ?.copyWith(color: _suave(context)),
          ),
        ],
      ],
    );
  }
}

/// Dos horas en punto, como se dicen aquí: 24 h.
String hora(DateTime d) =>
    '${d.hour.toString().padLeft(2, '0')}:${d.minute.toString().padLeft(2, '0')}';

String fecha(DateTime d) =>
    '${d.day.toString().padLeft(2, '0')}/${d.month.toString().padLeft(2, '0')}/${d.year}';
