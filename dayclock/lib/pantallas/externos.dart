import 'package:material_ui/material_ui.dart';

import '../datos/modelos.dart';
import '../ds/componentes.dart';
import '../ds/tema.dart';
import 'externo_entrada.dart';
import 'externo_salida.dart';

/// Personal externo: proveedores, fletes, mantenimiento. No están enrolados ni tienen
/// número, así que la entrada pide más —su cara y su INE— y la salida pide lo mínimo.
///
/// Aquí solo se decide a qué viene. Lo que sigue vive en su propia pantalla, porque
/// entrada y salida no se parecen en nada y mezclarlas obligaba a leer para saber qué
/// mirar. Dos caminos, se toca uno, y lo demás aparece completo.
class PantallaExternos extends StatelessWidget {
  const PantallaExternos({super.key});

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 24, 16, 32),
      children: [
        // Los dos caminos van dentro de una sola tarjeta, igual que en asistencia:
        // así se leen como una elección entre dos, y no como dos avisos sueltos
        // que de lejos se parecen. Es la misma pregunta de siempre —entrada o
        // salida— así que se ve igual aunque quien la contesta sea de fuera.
        TarjetaDs(
          acento: true,
          padding: 20,
          hijo: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                '¿Qué vas a registrar?',
                style: Theme.of(context).textTheme.titleMedium,
              ),
              const SizedBox(height: 4),
              Text(
                'Toca la que va con el momento de tu visita.',
                style: Theme.of(context).textTheme.bodySmall,
              ),
              const SizedBox(height: 16),
              _Camino(
                tipo: Tipo.entrada,
                alTocar: () => Navigator.of(context).push(
                  MaterialPageRoute(
                    builder: (_) => const PantallaExternoEntrada(),
                  ),
                ),
              ),
              const SizedBox(height: 12),
              _Camino(
                tipo: Tipo.salida,
                alTocar: () => Navigator.of(context).push(
                  MaterialPageRoute(
                    builder: (_) => const PantallaExternoSalida(),
                  ),
                ),
              ),
              const SizedBox(height: 14),
              Row(
                children: [
                  const Icon(
                    Icons.credit_card_outlined,
                    size: 16,
                    color: Ds.textoSuave,
                  ),
                  const SizedBox(width: 6),
                  Expanded(
                    child: Text(
                      'Al entrar se te pide tu INE; al salir, solo tu foto.',
                      style: Theme.of(context).textTheme.bodySmall,
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
        const SizedBox(height: 18),
        // Quién es de esta sección, dicho en voz baja y debajo de lo que hay que
        // hacer, como el recordatorio de asistencia. La banda navy que estaba
        // arriba gritaba una pregunta que la tarjeta ya hace mejor, y empujaba
        // hacia abajo lo único que se toca aquí.
        Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.badge_outlined, size: 18, color: Ds.textoSuave),
            const SizedBox(width: 8),
            Flexible(
              child: Text(
                'Este apartado es para personal externo que viene a cubrir un '
                'puesto en la sede.',
                textAlign: TextAlign.center,
                style: Theme.of(context).textTheme.bodySmall,
              ),
            ),
          ],
        ),
      ],
    );
  }
}

/// Uno de los dos caminos, con la misma forma que la opción de asistencia: el
/// icono en su cuadro de color, el título que dice en qué momento va, el renglón
/// que dice qué le van a pedir allá y la flecha de que esto lleva a otro lado.
///
/// Aquí no hay sugerencia —no hay sesión ni checada previa que mirar—, así que
/// ninguna de las dos trae la etiqueta de «Te toca»: las dos pesan igual hasta
/// que la persona dice a qué vino.
class _Camino extends StatelessWidget {
  const _Camino({required this.tipo, required this.alTocar});

  final Tipo tipo;
  final VoidCallback alTocar;

  @override
  Widget build(BuildContext context) {
    final entrada = tipo == Tipo.entrada;
    final color = entrada ? Ds.exito : Ds.info;

    return InkWell(
      onTap: alTocar,
      borderRadius: BorderRadius.circular(Ds.rTarjeta),
      child: Container(
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: Ds.superficie,
          borderRadius: BorderRadius.circular(Ds.rTarjeta),
          border: Border.all(color: Ds.borde),
        ),
        child: Row(
          children: [
            Container(
              width: 52,
              height: 52,
              decoration: BoxDecoration(
                color: color.withValues(alpha: 0.12),
                borderRadius: BorderRadius.circular(Ds.rControl),
              ),
              child: Icon(
                entrada ? Icons.login : Icons.logout,
                color: color,
                size: 26,
              ),
            ),
            const SizedBox(width: 14),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    entrada ? 'Entrada · Llegas' : 'Salida · Te vas',
                    style: Theme.of(context).textTheme.titleMedium,
                  ),
                  const SizedBox(height: 3),
                  Text(
                    entrada
                        ? 'Acabas de llegar a cubrir tu turno en la sede.'
                        : 'Terminaste lo que venías a hacer y ya te vas.',
                    style: Theme.of(context).textTheme.bodySmall,
                  ),
                ],
              ),
            ),
            const SizedBox(width: 6),
            const Icon(Icons.chevron_right, color: Ds.textoSuave),
          ],
        ),
      ),
    );
  }
}

/// La explicación de una pantalla, detrás del signo de interrogación de la barra.
///
/// En la entrada de la sede se lee poco y se mira mucho: el texto largo estorba a quien
/// ya sabe qué hacer, y le hace falta a quien llega por primera vez. Así que está, pero
/// solo cuando lo piden.
class AyudaDePantalla extends StatelessWidget {
  const AyudaDePantalla({super.key, required this.titulo, required this.texto});

  final String titulo;
  final String texto;

  @override
  Widget build(BuildContext context) {
    return IconButton(
      tooltip: 'Qué se hace aquí',
      icon: const Icon(Icons.help_outline),
      onPressed: () => showDialog<void>(
        context: context,
        builder: (context) => AlertDialog(
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(Ds.rModal),
          ),
          title: Text(titulo),
          content: Text(texto),
          actions: [
            FilledButton(
              onPressed: () => Navigator.of(context).pop(),
              child: const Text('Entendido'),
            ),
          ],
        ),
      ),
    );
  }
}

/// El aviso de que quedó registrado, igual para los dos caminos.
Future<void> avisarRegistrado(
  BuildContext context, {
  required Tipo tipo,
  String? sede,
  required DateTime cuando,
}) {
  return showDialog<void>(
    context: context,
    builder: (context) => AlertDialog(
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(Ds.rModal),
      ),
      icon: const Icon(Icons.check_circle_outline, color: Ds.exito, size: 40),
      title: Text('${tipo.texto} registrada'),
      content: Text(
        // Sin sede que nombrar —una salida sin entrada previa en el aparato—, la hora
        // sola dice todo lo que hay que decir.
        sede == null ? hora(cuando) : '$sede\n${hora(cuando)}',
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
}
