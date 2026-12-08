import 'package:material_ui/material_ui.dart';
import 'package:flutter/services.dart';

import '../camara/camara.dart';
import '../datos/almacen.dart';
import '../datos/modelos.dart';
import '../ds/componentes.dart';
import '../ds/tema.dart';

/// Dar de alta a alguien: su número, su nombre y cuatro fotos de su cara.
///
/// Las cuatro no son capricho: son los mismos movimientos que se le van a
/// pedir en la puerta, que es contra lo que después se compara. Con una sola,
/// la mitad de las checadas con gorra o de noche no pasarían.
class PantallaEnrolar extends StatefulWidget {
  const PantallaEnrolar({super.key});

  @override
  State<PantallaEnrolar> createState() => _PantallaEnrolarState();
}

class _PantallaEnrolarState extends State<PantallaEnrolar> {
  final _numero = TextEditingController();
  final _nombre = TextEditingController();
  final _puesto = TextEditingController();
  final _departamento = TextEditingController();
  String _sucursal = sucursales.first.nombre;
  final List<Foto> _fotos = [];
  bool _tomando = false;
  bool _enviando = false;

  @override
  void dispose() {
    _numero.dispose();
    _nombre.dispose();
    _puesto.dispose();
    _departamento.dispose();
    super.dispose();
  }

  bool get _completo =>
      _numero.text.trim().length >= 3 &&
      _nombre.text.trim().split(RegExp(r'\s+')).length >= 2 &&
      _fotos.length == pasosDeVida.length;

  Future<void> _enviar() async {
    setState(() => _enviando = true);
    await Future<void>.delayed(const Duration(milliseconds: 700));
    Almacen.instancia.enrolar(
      Empleado(
        numero: _numero.text.trim(),
        nombre: _nombre.text.trim(),
        sucursal: _sucursal,
        puesto: _puesto.text.trim().isEmpty
            ? 'Sin puesto'
            : _puesto.text.trim(),
        departamento: _departamento.text.trim().isEmpty
            ? 'Sin departamento'
            : _departamento.text.trim(),
        fotos: _fotos.map((f) => f.ruta).toList(),
      ),
    );
    if (!mounted) return;
    await showDialog<void>(
      context: context,
      builder: (_) => AlertDialog(
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(Ds.rModal),
        ),
        icon: const Icon(Icons.how_to_reg_outlined, color: Ds.exito, size: 40),
        title: const Text('Quedó enrolado'),
        content: Text(
          '${_nombre.text.trim()} ya puede checar con su número ${_numero.text.trim()}.',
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
    if (mounted) Navigator.of(context).pop();
  }

  @override
  Widget build(BuildContext context) {
    final faltan = pasosDeVida.length - _fotos.length;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Enrolar'),
        actions: [
          TextButton(
            onPressed: () {
              Almacen.instancia.salirRh();
              Navigator.of(context).pop();
            },
            child: const Text('Salir'),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 16, 16, 32),
        children: [
          TituloDs(
            'Dar de alta a alguien',
            apoyo: Almacen.instancia.usuarioRh == null
                ? null
                : 'Entró ${Almacen.instancia.usuarioRh}',
          ),
          const SizedBox(height: 20),
          TextField(
            controller: _numero,
            keyboardType: TextInputType.number,
            inputFormatters: [
              FilteringTextInputFormatter.digitsOnly,
              LengthLimitingTextInputFormatter(8),
            ],
            decoration: const InputDecoration(
              labelText: 'Número de empleado',
              hintText: '10877',
              prefixIcon: Icon(Icons.badge_outlined),
            ),
            onChanged: (_) => setState(() {}),
          ),
          const SizedBox(height: 14),
          TextField(
            controller: _nombre,
            textCapitalization: TextCapitalization.words,
            decoration: const InputDecoration(
              labelText: 'Nombre completo',
              hintText: 'Nombre y apellidos',
              prefixIcon: Icon(Icons.person_outline),
            ),
            onChanged: (_) => setState(() {}),
          ),
          const SizedBox(height: 14),
          TextField(
            controller: _puesto,
            textCapitalization: TextCapitalization.sentences,
            decoration: const InputDecoration(
              labelText: 'Puesto',
              hintText: 'Operador de reparto',
              prefixIcon: Icon(Icons.work_outline),
            ),
          ),
          const SizedBox(height: 14),
          TextField(
            controller: _departamento,
            textCapitalization: TextCapitalization.sentences,
            decoration: const InputDecoration(
              labelText: 'Departamento',
              hintText: 'Reparto',
              prefixIcon: Icon(Icons.corporate_fare_outlined),
            ),
          ),
          const SizedBox(height: 14),
          DropdownButtonFormField<String>(
            initialValue: _sucursal,
            decoration: const InputDecoration(
              labelText: 'Sucursal',
              prefixIcon: Icon(Icons.place_outlined),
            ),
            items: [
              for (final s in sucursales)
                DropdownMenuItem(value: s.nombre, child: Text(s.nombre)),
            ],
            onChanged: (v) => setState(() => _sucursal = v ?? _sucursal),
          ),
          const SizedBox(height: 24),
          Text(
            'Sus cuatro fotos',
            style: Theme.of(context).textTheme.titleMedium,
          ),
          const SizedBox(height: 4),
          Text(
            faltan == 0
                ? 'Ya están las cuatro. Si alguna salió mal, bórralas y repítelas.'
                : 'Los mismos cuatro movimientos de la puerta. Faltan $faltan.',
            style: Theme.of(context).textTheme.bodyMedium
                ?.copyWith(color: Ds.textoSuave),
          ),
          const SizedBox(height: 12),
          TiraFotos(_fotos, cuantas: pasosDeVida.length),
          const SizedBox(height: 12),
          if (_tomando && _fotos.length < pasosDeVida.length)
            VisorCamara(
              key: ValueKey(_fotos.length),
              instruccion: pasosDeVida[_fotos.length],
              alTomar: (f) => setState(() {
                _fotos.add(f);
                if (_fotos.length == pasosDeVida.length) _tomando = false;
              }),
            )
          else
            Row(
              children: [
                Expanded(
                  child: OutlinedButton.icon(
                    onPressed: _fotos.length == pasosDeVida.length
                        ? null
                        : () => setState(() => _tomando = true),
                    icon: const Icon(Icons.photo_camera_outlined),
                    label: Text(_fotos.isEmpty ? 'Tomar las fotos' : 'Seguir'),
                  ),
                ),
                if (_fotos.isNotEmpty) ...[
                  const SizedBox(width: 10),
                  OutlinedButton(
                    onPressed: () => setState(() {
                      _fotos.clear();
                      _tomando = false;
                    }),
                    child: const Text('Borrar'),
                  ),
                ],
              ],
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
            label: Text(_enviando ? 'Enviando…' : 'Enviar'),
          ),
        ],
      ),
    );
  }
}
