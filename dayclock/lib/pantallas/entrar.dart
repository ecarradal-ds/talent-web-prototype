import 'package:material_ui/material_ui.dart';

import '../datos/almacen.dart';
import '../ds/componentes.dart';
import '../ds/tema.dart';
import 'enrolar.dart';

/// Entrar como RH, con usuario y contraseña. Enrolar a alguien es darle de
/// alta la cara con la que va a checar todos los días: eso no puede quedar
/// abierto en un teléfono que vive en la puerta de la sede.
class PantallaEntrar extends StatefulWidget {
  const PantallaEntrar({super.key});

  @override
  State<PantallaEntrar> createState() => _PantallaEntrarState();
}

class _PantallaEntrarState extends State<PantallaEntrar> {
  final _usuario = TextEditingController();
  final _clave = TextEditingController();
  bool _verClave = false;
  bool _entrando = false;
  String? _error;

  @override
  void dispose() {
    _usuario.dispose();
    _clave.dispose();
    super.dispose();
  }

  Future<void> _entrar() async {
    setState(() {
      _entrando = true;
      _error = null;
    });
    await Future<void>.delayed(const Duration(milliseconds: 500));
    if (!mounted) return;
    // Prototipo: cualquier usuario con contraseña entra. Lo que importa aquí
    // es el flujo y quién queda registrado como quien enroló.
    if (_clave.text.length < 4) {
      setState(() {
        _entrando = false;
        _error = 'La contraseña va de 4 caracteres para arriba.';
      });
      return;
    }
    Almacen.instancia.entrarRh(_usuario.text.trim());
    if (!mounted) return;
    Navigator.of(context).pushReplacement(
      MaterialPageRoute(builder: (_) => const PantallaEnrolar()),
    );
  }

  @override
  Widget build(BuildContext context) {
    final puede = _usuario.text.trim().length >= 3 && _clave.text.isNotEmpty;

    return Scaffold(
      appBar: AppBar(title: const Text('Entrar')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 24, 16, 32),
        children: [
          const TituloDs(
            'Entra para enrolar',
            apoyo: 'Con tu usuario de Daystore. Solo quien recluta o administra la sede da de alta a alguien.',
          ),
          const SizedBox(height: 24),
          TextField(
            controller: _usuario,
            autocorrect: false,
            textInputAction: TextInputAction.next,
            decoration: const InputDecoration(
              labelText: 'Usuario',
              hintText: 'tu.usuario',
              prefixIcon: Icon(Icons.person_outline),
            ),
            onChanged: (_) => setState(() {}),
          ),
          const SizedBox(height: 14),
          TextField(
            controller: _clave,
            obscureText: !_verClave,
            decoration: InputDecoration(
              labelText: 'Contraseña',
              prefixIcon: const Icon(Icons.lock_outline),
              errorText: _error,
              suffixIcon: IconButton(
                onPressed: () => setState(() => _verClave = !_verClave),
                icon: Icon(
                  _verClave
                      ? Icons.visibility_off_outlined
                      : Icons.visibility_outlined,
                ),
                tooltip: _verClave
                    ? 'Esconder la contraseña'
                    : 'Ver la contraseña',
              ),
            ),
            onChanged: (_) => setState(() {}),
            onSubmitted: (_) => puede ? _entrar() : null,
          ),
          const SizedBox(height: 20),
          FilledButton(
            onPressed: !puede || _entrando ? null : _entrar,
            child: Text(_entrando ? 'Entrando…' : 'Entrar'),
          ),
          const SizedBox(height: 24),
          const AvisoDs(
            'Prototipo: no hay usuarios de verdad. Cualquier usuario con una contraseña de '
            '4 o más entra.',
            color: Ds.aviso,
          ),
        ],
      ),
    );
  }
}
