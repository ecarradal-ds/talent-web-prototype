import 'package:material_ui/material_ui.dart';
import 'package:flutter/services.dart';

import '../camara/camara.dart';
import '../datos/almacen.dart';
import '../datos/modelos.dart';
import '../ds/componentes.dart';
import '../ds/tema.dart';
import 'confirmar.dart';
import 'prueba_vida.dart';

/// La puerta. Este teléfono es de la sede, no de una persona: por él pasan todos.
///
/// Por eso son dos momentos. Primero **quién eres**: tecleas tu número y entras. Luego **lo
/// tuyo**: si te toca entrada o salida, tu rostro y tus últimas checadas. Al terminar se
/// cierra tu sesión, porque atrás viene otro y lo suyo no es asunto tuyo.
class PantallaAsistencia extends StatelessWidget {
  const PantallaAsistencia({super.key});

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: Almacen.instancia,
      builder: (context, _) {
        final quien = Almacen.instancia.sesion;
        return quien == null ? const _Identificarse() : _LoTuyo(quien: quien);
      },
    );
  }
}

/// Un campo y un botón. Quien checa trae prisa, a veces guantes y casi siempre fila atrás:
/// cada cosa de más aquí es tiempo en la entrada de la sede.
class _Identificarse extends StatefulWidget {
  const _Identificarse();

  @override
  State<_Identificarse> createState() => _IdentificarseState();
}

class _IdentificarseState extends State<_Identificarse> {
  final _numero = TextEditingController();
  String? _error;

  @override
  void dispose() {
    _numero.dispose();
    super.dispose();
  }

  void _entrar() {
    final e = Almacen.instancia.porNumero(_numero.text);
    if (e == null) {
      setState(
        () => _error =
            'No encontramos ese número. Revísalo, o pide que te enrolen.',
      );
      return;
    }
    _numero.clear();
    Almacen.instancia.entrarEmpleado(e);
  }

  @override
  Widget build(BuildContext context) {
    // Todo al centro y dentro de una tarjeta: el campo y el botón caen donde está el
    // pulgar, y la tarjeta los junta en una sola cosa en vez de tres sueltas.
    return GestureDetector(
      // Toca fuera y el teclado se va. El teclado numérico de iOS no trae tecla de
      // cerrar, así que sin esto no había manera de bajarlo.
      behavior: HitTestBehavior.opaque,
      onTap: () => FocusScope.of(context).unfocus(),
      child: LayoutBuilder(
        builder: (context, medidas) => SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(20, 20, 20, 24),
          child: ConstrainedBox(
            constraints: BoxConstraints(minHeight: medidas.maxHeight - 44),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                // El carrito de la marca, a caballo sobre el borde de la tarjeta: el
                // aro blanco de atrás hace que la tarjeta parezca abrirse alrededor
                // de él, y así se ve una sola pieza y no un icono suelto encima.
                Stack(
                  clipBehavior: Clip.none,
                  alignment: Alignment.topCenter,
                  children: [
                    Padding(
                      // La mitad del carrito queda arriba del borde.
                      padding: const EdgeInsets.only(top: 43),
                      child: Container(
                        width: double.infinity,
                        padding: const EdgeInsets.fromLTRB(24, 60, 24, 32),
                        decoration: BoxDecoration(
                          color: Ds.superficie,
                          borderRadius: BorderRadius.circular(24),
                          border: Border.all(color: Ds.borde),
                        ),
                        child: Column(
                          children: [
                            Text(
                              'Menú de asistencia',
                              textAlign: TextAlign.center,
                              style: Theme.of(context).textTheme.headlineSmall
                                  ?.copyWith(fontSize: 26, height: 1.15),
                            ),
                            const SizedBox(height: 8),
                            Text(
                              'Ingresa tu ID de empleado',
                              textAlign: TextAlign.center,
                              style: Theme.of(context).textTheme.bodyMedium
                                  ?.copyWith(
                                    fontSize: 15,
                                    color: Ds.textoSuave,
                                  ),
                            ),
                            const SizedBox(height: 26),
                            TextField(
                              controller: _numero,
                              keyboardType: TextInputType.number,
                              autofocus: true,
                              textAlign: TextAlign.center,
                              inputFormatters: [
                                FilteringTextInputFormatter.digitsOnly,
                                LengthLimitingTextInputFormatter(8),
                              ],
                              style: const TextStyle(
                                fontSize: 24,
                                fontWeight: FontWeight.w700,
                                letterSpacing: 3,
                              ),
                              decoration: InputDecoration(
                                // El campo va en gris claro: dentro de la tarjeta
                                // blanca, el blanco sobre blanco no se veía como campo.
                                fillColor: Ds.superficie2,
                                // La huella, que es lo que la gente asocia con checar.
                                prefixIcon: const Padding(
                                  padding: EdgeInsets.only(left: 16, right: 4),
                                  child: Icon(
                                    Icons.fingerprint,
                                    size: 28,
                                    color: Ds.textoSuave,
                                  ),
                                ),
                                prefixIconConstraints: const BoxConstraints(
                                  minWidth: 0,
                                ),
                                hintText: 'ID',
                                hintStyle: const TextStyle(
                                  fontSize: 20,
                                  fontWeight: FontWeight.w600,
                                  color: Ds.textoSuave,
                                ),
                                errorText: _error,
                                // Dos renglones: en uno, el mensaje se cortaba.
                                errorMaxLines: 2,
                                errorStyle: const TextStyle(height: 1.3),
                              ),
                              // Siempre reconstruye: el botón vive de si ya hay algo
                              // escrito.
                              onChanged: (_) => setState(() => _error = null),
                              onSubmitted: (_) => _entrar(),
                            ),
                            const SizedBox(height: 20),
                            FilledButton(
                              onPressed: _numero.text.trim().isEmpty
                                  ? null
                                  : _entrar,
                              style: FilledButton.styleFrom(
                                minimumSize: const Size.fromHeight(56),
                                textStyle: const TextStyle(
                                  fontFamily: 'Inter',
                                  fontSize: 18,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                              child: const Text('Ingresar'),
                            ),
                          ],
                        ),
                      ),
                    ),
                    Container(
                      padding: const EdgeInsets.all(7),
                      decoration: BoxDecoration(
                        color: Ds.superficie,
                        borderRadius: BorderRadius.circular(31),
                      ),
                      child: Container(
                        width: 72,
                        height: 72,
                        decoration: BoxDecoration(
                          color: Ds.navy,
                          borderRadius: BorderRadius.circular(24),
                        ),
                        alignment: Alignment.center,
                        child: const Icon(
                          Icons.schedule,
                          size: 40,
                          color: Ds.amarillo,
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 18),
                // El recordatorio de que el aparato es de todos, en voz baja: se lee
                // una vez y después solo estorbaría.
                Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    const Icon(
                      Icons.groups_outlined,
                      size: 18,
                      color: Ds.textoSuave,
                    ),
                    const SizedBox(width: 8),
                    Flexible(
                      child: Text(
                        'Este aparato es de la sede. Al terminar se cierra tu sesión.',
                        textAlign: TextAlign.center,
                        style: Theme.of(context).textTheme.bodySmall,
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// Ya entró: su nombre y la única decisión que falta, entrada o salida.
class _LoTuyo extends StatelessWidget {
  const _LoTuyo({required this.quien});

  final Empleado quien;

  Future<void> _checar(BuildContext context, Tipo tipo) async {
    // Primero la prueba de vida, que devuelve la foto que se queda; luego la
    // evidencia, que la enseña con sus datos. Si no termina la validación no hay
    // nada que mandar: no se registra nada a medias.
    //
    // El ciclo es para el icono de repetir: desde la evidencia se vuelve a la
    // primera foto, no a elegir entrada o salida, que eso ya lo decidió.
    while (true) {
      final foto = await Navigator.of(context).push<Foto>(
        MaterialPageRoute(builder: (_) => const PantallaPruebaVida()),
      );
      if (foto == null || !context.mounted) return;

      final listo = await Navigator.of(context).push<bool>(
        MaterialPageRoute(
          builder: (_) =>
              PantallaConfirmar(empleado: quien, tipo: tipo, foto: foto),
        ),
      );
      if (!context.mounted) return;
      // Registrada la checada, el aparato se queda libre para el que viene atrás.
      if (listo == true) {
        Almacen.instancia.salirEmpleado();
        return;
      }
      // `false` es el icono de repetir; nulo es la flecha de regreso.
      if (listo != false) return;
    }
  }

  @override
  Widget build(BuildContext context) {
    final tipo = Almacen.instancia.queSigue(quien.numero);

    return ListView(
      // Lo de aquí cabe justo en una pantalla, y así se queda: el botón de salir
      // es lo último, y medio botón asomando por debajo de la barra se ve roto
      // aunque se pueda rodar. Por eso los aires de arriba van cortos.
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 24),
      children: [
        // El nombre ya está arriba, en la barra: repetirlo aquí no dice nada nuevo.
        // Lo que sirve es que la persona reconozca de un vistazo que el aparato la
        // tiene bien —su área, su sede y su número— antes de darle a registrar.
        TarjetaDs(
          hijo: Column(
            children: [
              DatoDs(
                icono: Icons.corporate_fare_outlined,
                etiqueta: 'Departamento',
                valor: quien.departamento,
              ),
              const Divider(height: 1, color: Ds.borde),
              DatoDs(
                icono: Icons.place_outlined,
                etiqueta: 'Sucursal',
                valor: quien.sucursal,
              ),
              const Divider(height: 1, color: Ds.borde),
              DatoDs(
                icono: Icons.badge_outlined,
                etiqueta: 'ID de empleado',
                valor: quien.numero,
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),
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
                'Toca la que va con el momento de tu turno.',
                style: Theme.of(context).textTheme.bodySmall,
              ),
              const SizedBox(height: 16),
              // Las dos, siempre: el aparato propone lo que le toca por su última
              // checada, pero quien decide es la persona. Un turno partido, una
              // salida a comer o una checada que no entró rompen cualquier
              // suposición, y corregirla después es un trámite con RH.
              //
              // Una debajo de la otra y no lado a lado: así cada una cabe con su
              // renglón de explicación, que es lo único que evita la confusión de
              // quien va saliendo y pica entrada.
              _Opcion(
                tipo: Tipo.entrada,
                sugerida: tipo == Tipo.entrada,
                alTocar: () => _checar(context, Tipo.entrada),
              ),
              const SizedBox(height: 12),
              _Opcion(
                tipo: Tipo.salida,
                sugerida: tipo == Tipo.salida,
                alTocar: () => _checar(context, Tipo.salida),
              ),
              const SizedBox(height: 14),
              Row(
                children: [
                  const Icon(
                    Icons.photo_camera_outlined,
                    size: 16,
                    color: Ds.textoSuave,
                  ),
                  const SizedBox(width: 6),
                  Expanded(
                    child: Text(
                      'Después validas tu rostro y mandas tu foto.',
                      style: Theme.of(context).textTheme.bodySmall,
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
        const SizedBox(height: 14),
        // La puerta de atrás: la sesión se cierra sola al quedar la checada, pero
        // quien entró y no va a checar —se equivocó de número, está probando el
        // aparato— no tiene por qué dejarla abierta para el que viene detrás.
        OutlinedButton.icon(
          onPressed: Almacen.instancia.salirEmpleado,
          icon: const Icon(Icons.logout),
          label: const Text('Salir de mi sesión'),
        ),
      ],
    );
  }
}

/// Entrada o salida, una debajo de la otra, con su explicación al lado.
///
/// El par de azulejos cuadrados decía «Entrada» y «Salida» y nada más: quien llega
/// de noche a cubrir un turno partido tenía que adivinar cuál era la suya. Ahora cada
/// una dice en qué momento del turno va, que es lo que de verdad se pregunta la gente.
///
/// La que el aparato cree que toca va marcada con su color y un «Te toca», pero las dos
/// se pueden tocar: la marca es una pista, no una puerta.
class _Opcion extends StatelessWidget {
  const _Opcion({
    required this.tipo,
    required this.sugerida,
    required this.alTocar,
  });

  final Tipo tipo;
  final bool sugerida;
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
          border: Border.all(
            color: sugerida ? color : Ds.borde,
            width: sugerida ? 2 : 1,
          ),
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
                  Row(
                    children: [
                      Text(
                        entrada ? 'Entrada · Inicio' : 'Salida · Fin',
                        style: Theme.of(context).textTheme.titleMedium,
                      ),
                      if (sugerida) ...[
                        const SizedBox(width: 8),
                        EtiquetaDs('Te toca', color: color),
                      ],
                    ],
                  ),
                  const SizedBox(height: 3),
                  Text(
                    entrada
                        ? 'Acabas de llegar y empiezas tu turno.'
                        : 'Terminaste tu turno y ya te vas.',
                    style: Theme.of(context).textTheme.bodySmall,
                  ),
                ],
              ),
            ),
            const SizedBox(width: 6),
            Icon(Icons.chevron_right, color: sugerida ? color : Ds.textoSuave),
          ],
        ),
      ),
    );
  }
}
