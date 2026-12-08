import 'package:material_ui/material_ui.dart';
import 'package:webview_flutter/webview_flutter.dart';

import '../ds/componentes.dart';
import '../ds/tema.dart';

/// La ayuda vive en la web, no en la app.
///
/// Así RH cambia una respuesta sin publicar una versión nueva en las tiendas,
/// que para una duda de la puerta sería tardísimo. Aquí solo se muestra.
const ligaAyuda = 'https://daystore.mx/ayuda-dayclock';

class PantallaAyuda extends StatefulWidget {
  const PantallaAyuda({super.key});

  @override
  State<PantallaAyuda> createState() => _PantallaAyudaState();
}

class _PantallaAyudaState extends State<PantallaAyuda> {
  late final WebViewController _control;
  bool _cargando = true;
  bool _fallo = false;

  @override
  void initState() {
    super.initState();
    _control = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setNavigationDelegate(
        NavigationDelegate(
          onPageStarted: (_) => setState(() {
            _cargando = true;
            _fallo = false;
          }),
          onPageFinished: (_) => setState(() => _cargando = false),
          onWebResourceError: (_) => setState(() {
            _cargando = false;
            _fallo = true;
          }),
        ),
      )
      ..loadRequest(Uri.parse(ligaAyuda));
  }

  @override
  Widget build(BuildContext context) {
    if (_fallo) {
      // Sin internet la ayuda no se abre: se dice y se ofrece reintentar, en
      // vez de dejar una pantalla en blanco que parece que la app se trabó.
      return ListView(
        padding: const EdgeInsets.fromLTRB(16, 20, 16, 32),
        children: [
          const TituloDs('Ayuda'),
          const SizedBox(height: 20),
          const AvisoDs(
            'No pudimos abrir la ayuda. Revisa tu internet y vuelve a intentar.',
            color: Ds.peligro,
            icono: Icons.wifi_off,
          ),
          const SizedBox(height: 16),
          FilledButton.icon(
            onPressed: () => _control.loadRequest(Uri.parse(ligaAyuda)),
            icon: const Icon(Icons.refresh),
            label: const Text('Volver a intentar'),
          ),
        ],
      );
    }

    return Stack(
      children: [
        WebViewWidget(controller: _control),
        if (_cargando) const LinearProgressIndicator(minHeight: 3),
      ],
    );
  }
}
