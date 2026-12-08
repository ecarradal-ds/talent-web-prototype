import 'package:material_ui/material_ui.dart';

import '../camara/camara.dart';
import '../datos/almacen.dart';
import '../datos/modelos.dart';
import '../ds/componentes.dart';
import '../ds/tema.dart';

/// La evidencia: la última foto de la validación con todo lo que se va a
/// sellar junto a ella. Antes de mandar nada se ve lo que se va a mandar: si
/// la foto salió movida o algún dato está mal, aquí se repite, no después con
/// un reclamo en recursos humanos.
class PantallaConfirmar extends StatefulWidget {
  const PantallaConfirmar({
    super.key,
    required this.empleado,
    required this.tipo,
    required this.foto,
  });

  final Empleado empleado;
  final Tipo tipo;

  /// La que se queda: la última de los cuatro movimientos.
  final Foto foto;

  @override
  State<PantallaConfirmar> createState() => _PantallaConfirmarState();
}

class _PantallaConfirmarState extends State<PantallaConfirmar> {
  bool _enviando = false;

  /// La hora que se sella es la de este momento, no la de cuando se abrió la
  /// pantalla: entre la foto y el envío puede pasar un rato.
  late final DateTime _cuando = DateTime.now();

  Future<void> _enviar() async {
    setState(() => _enviando = true);
    await Future<void>.delayed(const Duration(milliseconds: 600));
    final cuando = DateTime.now();
    Almacen.instancia.registrar(
      Registro(
        quien: widget.empleado.numero,
        tipo: widget.tipo,
        cuando: cuando,
        sucursal: widget.empleado.sucursal,
        coordenadas: coordenadasDe(widget.empleado.sucursal),
        foto: widget.foto.ruta,
      ),
    );
    if (!mounted) return;
    await showDialog<void>(
      context: context,
      builder: (_) => AlertDialog(
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(Ds.rModal),
        ),
        icon: const Icon(Icons.check_circle_outline, color: Ds.exito, size: 40),
        title: Text('${widget.tipo.texto} registrada'),
        content: Text(
          '${widget.empleado.nombre}, quedó a las ${hora(cuando)}. '
          'Lo puedes ver en tu historial.',
          textAlign: TextAlign.center,
        ),
        actions: [
          FilledButton(
            onPressed: () => Navigator.of(context).pop(),
            child: const Text('Listo'),
          ),
        ],
      ),
    );
    // Con `true` el que llamó sabe que sí quedó registrada y puede cerrar la sesión.
    if (mounted) Navigator.of(context).pop(true);
  }

  @override
  Widget build(BuildContext context) {
    final e = widget.empleado;
    final entrada = widget.tipo == Tipo.entrada;
    final color = entrada ? Ds.exito : Ds.info;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Tu evidencia'),
        actions: [
          // Repetir aquí es empezar de cero: la foto no se toma suelta, sale de
          // la validación, y una foto sin sus cuatro movimientos no prueba nada.
          IconButton(
            tooltip: 'Repetir las fotos',
            onPressed: _enviando
                ? null
                : () => Navigator.of(context).pop(false),
            icon: const Icon(Icons.replay),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 16, 16, 32),
        children: [
          AvancePasos(
            hechos: pasosDeVida.length,
            total: pasosDeVida.length,
            etiqueta: 'Revísala y envíala',
          ),
          const SizedBox(height: 16),
          Text(
            'Esto es lo que se manda',
            style: Theme.of(context).textTheme.titleLarge,
          ),
          const SizedBox(height: 4),
          Text(
            'Tu foto y los datos con los que queda sellada tu checada.',
            style: Theme.of(context).textTheme.bodyMedium
                ?.copyWith(color: Ds.textoSuave),
          ),
          const SizedBox(height: 16),
          VistaFoto(widget.foto, alto: 260),
          const SizedBox(height: 16),
          TarjetaDs(
            hijo: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Lo primero, lo que se está registrando: si esto está mal, lo
                // demás da igual.
                Row(
                  children: [
                    Expanded(
                      child: Text(
                        'Tipo de registro',
                        style: Theme.of(context).textTheme.bodySmall,
                      ),
                    ),
                    EtiquetaDs(
                      entrada ? 'Entrada · Inicio' : 'Salida · Fin',
                      color: color,
                      icono: entrada ? Icons.login : Icons.logout,
                    ),
                  ],
                ),
                const Divider(height: 20, color: Ds.borde),
                DatoDs(
                  etiqueta: 'Fecha y hora',
                  valor: '${hora(_cuando)} · ${fecha(_cuando)}',
                  icono: Icons.schedule,
                ),
                DatoDs(
                  etiqueta: 'ID de empleado',
                  valor: e.numero,
                  icono: Icons.badge_outlined,
                ),
                DatoDs(
                  etiqueta: 'Sucursal',
                  valor: e.sucursal,
                  icono: Icons.place_outlined,
                ),
                DatoDs(
                  etiqueta: 'Coordenadas',
                  valor: coordenadasDe(e.sucursal),
                  icono: Icons.my_location_outlined,
                ),
              ],
            ),
          ),
          const SizedBox(height: 20),
          FilledButton.icon(
            onPressed: _enviando ? null : _enviar,
            icon: _enviando
                ? const SizedBox(
                    width: 18,
                    height: 18,
                    child: CircularProgressIndicator(
                      strokeWidth: 2,
                      color: Colors.white,
                    ),
                  )
                : const Icon(Icons.send_outlined),
            label: Text(_enviando ? 'Enviando…' : 'Enviar evidencia'),
          ),
        ],
      ),
    );
  }
}
