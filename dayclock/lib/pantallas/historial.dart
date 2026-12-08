import 'package:material_ui/material_ui.dart';

import '../datos/almacen.dart';
import '../datos/modelos.dart';
import '../ds/componentes.dart';
import '../ds/tema.dart';

/// Lo que ya checó, de lo más nuevo a lo más viejo, agrupado por día.
///
/// Sirve para lo que la gente de verdad hace con esto: comprobar que sí quedó
/// registrada su entrada el día que la nómina dice que faltó.
/// El historial con su propia barra, para abrirlo encima de lo suyo.
class PantallaMiHistorial extends StatelessWidget {
  const PantallaMiHistorial({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Mi historial')),
      // La barra de arriba ya dice dónde está: adentro no se repite el título.
      body: const SafeArea(child: PantallaHistorial(conTitulo: false)),
    );
  }
}

class PantallaHistorial extends StatelessWidget {
  const PantallaHistorial({super.key, this.conTitulo = true});

  /// Falso cuando se abre empujado, con su propia barra arriba.
  final bool conTitulo;

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: Almacen.instancia,
      builder: (context, _) {
        final quien = Almacen.instancia.sesion;
        if (quien == null) {
          return ListView(
            padding: const EdgeInsets.fromLTRB(16, 20, 16, 32),
            children: [
              if (conTitulo) ...[
                const TituloDs('Historial'),
                const SizedBox(height: 40),
              ],
              const Icon(Icons.lock_outline, size: 48, color: Ds.textoSuave),
              const SizedBox(height: 12),
              Text(
                'Aquí ves tus checadas. Escribe tu número en Checar para entrar a lo tuyo.',
                textAlign: TextAlign.center,
                style: Theme.of(context).textTheme.bodyMedium
                    ?.copyWith(color: Ds.textoSuave),
              ),
            ],
          );
        }

        final registros = Almacen.instancia.suyas(quien.numero);

        if (registros.isEmpty) {
          return ListView(
            padding: const EdgeInsets.fromLTRB(16, 20, 16, 32),
            children: [
              if (conTitulo)
                TituloDs('Historial', apoyo: quien.nombre)
              else
                Text(
                  quien.nombre,
                  style: Theme.of(context).textTheme.bodyMedium,
                ),
              const SizedBox(height: 40),
              const Icon(Icons.history, size: 48, color: Ds.textoSuave),
              const SizedBox(height: 12),
              Text(
                'Todavía no tienes checadas. La primera que mandes aparece aquí.',
                textAlign: TextAlign.center,
                style: Theme.of(context).textTheme.bodyMedium
                    ?.copyWith(color: Ds.textoSuave),
              ),
            ],
          );
        }

        // Un encabezado por día: así se lee «el martes entré y salí».
        final dias = <String, List<Registro>>{};
        for (final r in registros) {
          dias.putIfAbsent(fecha(r.cuando), () => []).add(r);
        }

        return ListView(
          padding: const EdgeInsets.fromLTRB(16, 20, 16, 32),
          children: [
            if (conTitulo)
              TituloDs(
                'Historial',
                apoyo: registros.length == 1
                    ? '${quien.pila}: 1 checada'
                    : '${quien.pila}: ${registros.length} checadas',
              )
            else
              Text(
                registros.length == 1
                    ? '${quien.nombre} · 1 checada'
                    : '${quien.nombre} · ${registros.length} checadas',
                style: Theme.of(context).textTheme.bodyMedium
                    ?.copyWith(color: Ds.textoSuave),
              ),
            const SizedBox(height: 20),
            for (final dia in dias.entries) ...[
              Padding(
                padding: const EdgeInsets.only(bottom: 8),
                child: Text(
                  dia.key,
                  style: Theme.of(context).textTheme.titleMedium,
                ),
              ),
              for (final r in dia.value)
                Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: TarjetaDs(
                    hijo: Row(
                      children: [
                        Icon(
                          r.tipo == Tipo.entrada ? Icons.login : Icons.logout,
                          color: r.tipo == Tipo.entrada ? Ds.exito : Ds.info,
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                r.tipo.texto,
                                style: Theme.of(context).textTheme.titleMedium,
                              ),
                              const SizedBox(height: 2),
                              Text(
                                r.sucursal,
                                style: Theme.of(context).textTheme.bodySmall,
                              ),
                            ],
                          ),
                        ),
                        Text(
                          hora(r.cuando),
                          style: Theme.of(context).textTheme.titleMedium,
                        ),
                      ],
                    ),
                  ),
                ),
              const SizedBox(height: 10),
            ],
          ],
        );
      },
    );
  }
}
