import 'package:material_ui/material_ui.dart';

import '../camara/camara.dart';
import '../datos/almacen.dart';
import '../datos/modelos.dart';
import '../ds/componentes.dart';
import '../ds/tema.dart';
import 'externos.dart';
import 'paso_foto.dart';

/// La entrada de un externo: qué turno viene a cubrir, su rostro y su credencial.
class PantallaExternoEntrada extends StatefulWidget {
  const PantallaExternoEntrada({super.key});

  @override
  State<PantallaExternoEntrada> createState() => _PantallaExternoEntradaState();
}

class _PantallaExternoEntradaState extends State<PantallaExternoEntrada> {
  final _busqueda = TextEditingController();

  /// La sede elegida con el botón de filtro: queda arriba como una etiqueta con su tache.
  Sucursal? _filtro;
  Sucursal? _sucursal;
  Turno? _turno;
  Foto? _rostro;
  Foto? _ine;
  bool _enviando = false;

  @override
  void dispose() {
    _busqueda.dispose();
    super.dispose();
  }

  bool get _completo =>
      _sucursal != null && _turno != null && _rostro != null && _ine != null;

  /// Los turnos que hoy puede tomar, ya filtrados: una tarjeta por cada uno.
  List<({Sucursal sede, Turno turno})> get _turnos {
    final sedes = _filtro != null
        ? [_filtro!]
        : buscarSucursales(_busqueda.text);
    return [
      for (final s in sedes)
        for (final t in s.turnos) (sede: s, turno: t),
    ];
  }

  /// La lista de sedes, para elegir una con el botón de filtro.
  Future<void> _elegirFiltro() async {
    final elegida = await showModalBottomSheet<Sucursal>(
      context: context,
      showDragHandle: true,
      builder: (context) => SafeArea(
        child: ListView(
          shrinkWrap: true,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 0, 20, 8),
              child: Text(
                'Filtrar por sucursal',
                style: Theme.of(context).textTheme.titleLarge,
              ),
            ),
            for (final s in sucursales)
              ListTile(
                leading: const Icon(Icons.store_outlined),
                title: Text(s.nombre),
                trailing: _filtro?.id == s.id
                    ? const Icon(Icons.check, color: Ds.primario)
                    : null,
                onTap: () => Navigator.of(context).pop(s),
              ),
          ],
        ),
      ),
    );
    if (elegida == null) return;
    setState(() {
      _filtro = elegida;
      _busqueda.clear();
      if (_sucursal?.id != elegida.id) {
        _sucursal = null;
        _turno = null;
      }
    });
  }

  Future<void> _enviar() async {
    setState(() => _enviando = true);
    await Future<void>.delayed(const Duration(milliseconds: 600));
    final cuando = DateTime.now();
    Almacen.instancia.registrar(
      Registro(
        quien: 'Personal externo',
        tipo: Tipo.entrada,
        cuando: cuando,
        sucursal: _sucursal!.nombre,
        foto: _rostro?.ruta,
        ine: _ine?.ruta,
        externo: true,
      ),
    );
    if (!mounted) return;
    await avisarRegistrado(
      context,
      tipo: Tipo.entrada,
      sede: _sucursal!.nombre,
      cuando: cuando,
    );
    // Ya quedó: se vuelve al menú, que es donde empieza el siguiente.
    if (mounted) Navigator.of(context).pop();
  }

  @override
  Widget build(BuildContext context) {
    final turnos = _turnos;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Entrada'),
        actions: const [
          AyudaDePantalla(
            titulo: 'Tu entrada',
            texto:
                'Busca tu sucursal y toca el turno que vienes a cubrir. Luego tomas una '
                'foto de tu rostro y otra de tu INE, y mandas tu entrada.\n\n'
                'Al salir solo te pediremos tu foto.',
          ),
        ],
      ),
      body: SafeArea(child: _turno == null ? _buscador(turnos) : _fotos()),
    );
  }

  /// Mientras no hay turno elegido: el buscador y las tarjetas.
  Widget _buscador(List<({Sucursal sede, Turno turno})> turnos) {
    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 32),
      children: [
        Text(
          'Toca el turno que vienes a cubrir.',
          style: Theme.of(context).textTheme.bodyMedium
              ?.copyWith(color: Ds.textoSuave),
        ),
        const SizedBox(height: 14),
        Row(
          children: [
            Expanded(
              child: TextField(
                controller: _busqueda,
                decoration: InputDecoration(
                  hintText: 'Buscar sucursal…',
                  prefixIcon: const Icon(Icons.search),
                  suffixIcon: _busqueda.text.isEmpty
                      ? null
                      : IconButton(
                          tooltip: 'Borrar',
                          icon: const Icon(Icons.close),
                          onPressed: () => setState(() => _busqueda.clear()),
                        ),
                ),
                onChanged: (_) => setState(() => _filtro = null),
              ),
            ),
            const SizedBox(width: 10),
            // El filtro, para quien prefiere escoger de una lista a teclear.
            Material(
              color: Ds.navy,
              borderRadius: BorderRadius.circular(Ds.rControl),
              child: InkWell(
                onTap: _elegirFiltro,
                borderRadius: BorderRadius.circular(Ds.rControl),
                child: const SizedBox(
                  width: Ds.alturaToque,
                  height: Ds.alturaToque,
                  child: Icon(Icons.filter_alt, color: Colors.white),
                ),
              ),
            ),
          ],
        ),
        if (_filtro != null) ...[
          const SizedBox(height: 12),
          Align(
            alignment: Alignment.centerLeft,
            child: Chip(
              avatar: const Icon(Icons.store_outlined, size: 18),
              label: Text(_filtro!.nombre),
              onDeleted: () => setState(() {
                _filtro = null;
                _sucursal = null;
                _turno = null;
              }),
            ),
          ),
        ],
        const SizedBox(height: 14),
        if (turnos.isEmpty)
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 12),
            child: Text(
              'Ninguna sucursal se llama así. Prueba con menos letras.',
              style: Theme.of(context).textTheme.bodyMedium
                  ?.copyWith(color: Ds.textoSuave),
            ),
          )
        else
          for (final t in turnos)
            Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: _TarjetaTurno(
                sede: t.sede,
                turno: t.turno,
                elegido: false,
                alElegir: () => setState(() {
                  _sucursal = t.sede;
                  _turno = t.turno;
                }),
              ),
            ),
      ],
    );
  }

  /// Ya eligió turno: desaparece la lista y queda lo que falta.
  ///
  /// Con dieciséis tarjetas arriba, las fotos quedaban tan abajo que nadie las veía.
  /// Elegido el turno, la pantalla se queda solo con él y con lo que sigue.
  Widget _fotos() {
    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 32),
      children: [
        _TarjetaTurno(
          sede: _sucursal!,
          turno: _turno!,
          elegido: true,
          alElegir: () {},
        ),
        Align(
          alignment: Alignment.centerLeft,
          child: TextButton.icon(
            onPressed: _enviando
                ? null
                : () => setState(() {
                    _sucursal = null;
                    _turno = null;
                  }),
            icon: const Icon(Icons.swap_horiz),
            label: const Text('Elegir otro turno'),
          ),
        ),
        const SizedBox(height: 6),
        PasoFoto(
          titulo: 'Tu rostro',
          foto: _rostro,
          guia: GuiaVisor.rostro,
          frontal: true,
          alTomar: (f) => setState(() => _rostro = f),
          alBorrar: () => setState(() => _rostro = null),
        ),
        const SizedBox(height: 16),
        PasoFoto(
          titulo: 'Tu INE',
          ayuda: 'De frente, que se lea tu nombre.',
          foto: _ine,
          guia: GuiaVisor.credencial,
          frontal: false,
          alTomar: (f) => setState(() => _ine = f),
          alBorrar: () => setState(() => _ine = null),
        ),
        const SizedBox(height: 24),
        FilledButton.icon(
          onPressed: !_completo || _enviando ? null : _enviar,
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
          label: Text(_enviando ? 'Enviando…' : 'Enviar mi entrada'),
        ),
      ],
    );
  }
}

/// Un turno que hoy puede tomar: de qué sede es, de cuándo a cuándo y si está libre.
class _TarjetaTurno extends StatelessWidget {
  const _TarjetaTurno({
    required this.sede,
    required this.turno,
    required this.elegido,
    required this.alElegir,
  });

  final Sucursal sede;
  final Turno turno;
  final bool elegido;
  final VoidCallback alElegir;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: alElegir,
      borderRadius: BorderRadius.circular(Ds.rTarjeta),
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: Ds.superficie,
          borderRadius: BorderRadius.circular(Ds.rTarjeta),
          border: Border.all(
            color: elegido ? Ds.primario : Ds.borde,
            width: elegido ? 2 : 1,
          ),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Expanded(
                  child: Text(
                    sede.nombre,
                    style: Theme.of(context).textTheme.titleMedium
                        ?.copyWith(color: Ds.navy),
                  ),
                ),
                const SizedBox(width: 8),
                EtiquetaDs(
                  elegido ? 'Elegido' : 'Disponible',
                  color: elegido ? Ds.primario : Ds.exito,
                  icono: elegido ? Icons.check : null,
                ),
              ],
            ),
            const SizedBox(height: 12),
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(
                  child: DatoDs(
                    icono: Icons.calendar_today_outlined,
                    etiqueta: 'Turno',
                    valor: '${turno.nombre} · ${fecha(DateTime.now())}',
                  ),
                ),
                Expanded(
                  child: DatoDs(
                    icono: Icons.schedule,
                    etiqueta: 'Horario',
                    valor: '${turno.entrada} a ${turno.salida}',
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
