import 'package:material_ui/material_ui.dart';

/// Los tokens del design system de DayStore, tal cual están en la web
/// (`src/app/globals.css`): los mismos hex, los mismos radios y la misma
/// tipografía. Si allá cambia un color, aquí cambia el mismo renglón.
class Ds {
  // Marca
  static const navy = Color(0xFF0F4A76);
  static const amarillo = Color(0xFFFDC615);

  // Claro
  static const bg = Color(0xFFF8FAFC);
  static const superficie = Color(0xFFFFFFFF);
  static const superficie2 = Color(0xFFF1F5F9);
  static const borde = Color(0xFFE2E8F0);
  static const texto = Color(0xFF0F172A);
  static const textoSuave = Color(0xFF64748B);
  static const primario = Color(0xFF2563EB);
  static const primarioHover = Color(0xFF1D4ED8);
  static const acento = Color(0xFFF59E0B);

  // Oscuro
  static const bgOsc = Color(0xFF0F172A);
  static const superficieOsc = Color(0xFF1E293B);
  static const superficie2Osc = Color(0xFF172032);
  static const bordeOsc = Color(0xFF334155);
  static const textoOsc = Color(0xFFF1F5F9);
  static const textoSuaveOsc = Color(0xFF94A3B8);
  static const primarioOsc = Color(0xFF3B82F6);
  static const acentoOsc = Color(0xFFFBBF24);

  // Estados. Nunca van solos: siempre con su palabra o su icono.
  static const exito = Color(0xFF10B981);
  static const peligro = Color(0xFFEF4444);
  static const aviso = Color(0xFFF59E0B);
  static const info = Color(0xFF3B82F6);

  // Radios: 12 en controles, 16 en tarjetas, 20 en modales.
  static const rControl = 12.0;
  static const rTarjeta = 16.0;
  static const rModal = 20.0;

  /// Alto mínimo de todo lo que se toca. Esto se usa de pie, con guantes y con
  /// prisa en la puerta de la sede: nada más chico se falla.
  static const alturaToque = 52.0;
}

ThemeData temaDayStore({Brightness brillo = Brightness.light}) {
  final oscuro = brillo == Brightness.dark;
  final primario = oscuro ? Ds.primarioOsc : Ds.primario;
  final superficie = oscuro ? Ds.superficieOsc : Ds.superficie;
  final texto = oscuro ? Ds.textoOsc : Ds.texto;
  final suave = oscuro ? Ds.textoSuaveOsc : Ds.textoSuave;
  final borde = oscuro ? Ds.bordeOsc : Ds.borde;

  // Inter para todo; si el teléfono no la trae, la que tenga de sistema.
  const familia = 'Inter';

  return ThemeData(
    useMaterial3: true,
    brightness: brillo,
    scaffoldBackgroundColor: oscuro ? Ds.bgOsc : Ds.bg,
    fontFamily: familia,
    colorScheme: ColorScheme.fromSeed(
      seedColor: primario,
      brightness: brillo,
      primary: primario,
      surface: superficie,
      error: Ds.peligro,
    ),
    appBarTheme: AppBarTheme(
      backgroundColor: superficie,
      foregroundColor: texto,
      elevation: 0,
      scrolledUnderElevation: 0,
      centerTitle: false,
      titleTextStyle: TextStyle(
        fontFamily: familia,
        fontSize: 20,
        fontWeight: FontWeight.w700,
        color: texto,
      ),
      shape: Border(bottom: BorderSide(color: borde)),
    ),
    cardTheme: CardThemeData(
      color: superficie,
      elevation: 0,
      margin: EdgeInsets.zero,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(Ds.rTarjeta),
        side: BorderSide(color: borde),
      ),
    ),
    dividerTheme: DividerThemeData(color: borde, thickness: 1, space: 1),
    filledButtonTheme: FilledButtonThemeData(
      style: FilledButton.styleFrom(
        backgroundColor: primario,
        foregroundColor: Colors.white,
        disabledBackgroundColor: oscuro ? Ds.bordeOsc : Ds.borde,
        disabledForegroundColor: suave,
        minimumSize: const Size.fromHeight(Ds.alturaToque),
        textStyle: const TextStyle(
          fontFamily: familia,
          fontSize: 16,
          fontWeight: FontWeight.w600,
        ),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(Ds.rControl),
        ),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        foregroundColor: texto,
        minimumSize: const Size.fromHeight(Ds.alturaToque),
        side: BorderSide(color: borde),
        textStyle: const TextStyle(
          fontFamily: familia,
          fontSize: 16,
          fontWeight: FontWeight.w600,
        ),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(Ds.rControl),
        ),
      ),
    ),
    textButtonTheme: TextButtonThemeData(
      style: TextButton.styleFrom(foregroundColor: primario),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: superficie,
      hintStyle: TextStyle(color: suave),
      labelStyle: TextStyle(color: suave),
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 18),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(Ds.rControl),
        borderSide: BorderSide(color: borde),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(Ds.rControl),
        borderSide: BorderSide(color: borde),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(Ds.rControl),
        borderSide: BorderSide(color: primario, width: 2),
      ),
      errorBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(Ds.rControl),
        borderSide: const BorderSide(color: Ds.peligro),
      ),
      focusedErrorBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(Ds.rControl),
        borderSide: const BorderSide(color: Ds.peligro, width: 2),
      ),
    ),
    navigationBarTheme: NavigationBarThemeData(
      backgroundColor: superficie,
      indicatorColor: primario.withValues(alpha: 0.14),
      elevation: 0,
      height: 68,
      labelTextStyle: WidgetStatePropertyAll(
        TextStyle(fontFamily: familia, fontSize: 12, color: suave),
      ),
    ),
    textTheme: TextTheme(
      headlineSmall: TextStyle(
        fontFamily: familia,
        fontSize: 24,
        fontWeight: FontWeight.w700,
        color: texto,
      ),
      titleLarge: TextStyle(
        fontFamily: familia,
        fontSize: 20,
        fontWeight: FontWeight.w700,
        color: texto,
      ),
      titleMedium: TextStyle(
        fontFamily: familia,
        fontSize: 16,
        fontWeight: FontWeight.w600,
        color: texto,
      ),
      bodyLarge: TextStyle(fontFamily: familia, fontSize: 16, color: texto),
      bodyMedium: TextStyle(fontFamily: familia, fontSize: 14, color: texto),
      bodySmall: TextStyle(fontFamily: familia, fontSize: 13, color: suave),
    ),
  );
}
