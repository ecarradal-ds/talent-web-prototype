// Las dudas que llegan todos los días a quien recluta, contestadas como se contestan por
// teléfono: de frente, en una o dos frases, sin palabras de reclutador.

export interface Duda { pregunta: string; respuesta: string }

export const dudas: Duda[] = [
  {
    pregunta: '¿Cuándo me llaman?',
    respuesta: 'Si tu solicitud va bien, te llamamos en los siguientes tres días hábiles. En Mis procesos ves en qué va cada vacante y qué sigue, sin esperar la llamada.',
  },
  {
    pregunta: '¿Necesito CV?',
    respuesta: 'No. Puedes contarnos tu experiencia con una nota de voz: dinos en qué has trabajado y cuánto tiempo. Vale igual que un CV.',
  },
  {
    pregunta: '¿Necesito correo electrónico?',
    respuesta: 'Sí, pero en un segundo paso. Primero tu cuenta se crea con tu celular y un código. Luego te pedimos tu correo y lo validamos con otro código: por ahí te mandamos tu cita y tu oferta. El día a día lo sigues aquí, en Mis procesos.',
  },
  {
    pregunta: '¿Qué papeles me van a pedir?',
    respuesta: 'Tu INE, tu CURP, tu número de seguridad social y tu constancia de situación fiscal. No los necesitas para postularte: los puedes ir subiendo desde Mi perfil cuando puedas, y el día que quedes ya no te los pedimos.',
  },
  {
    pregunta: '¿Me cuesta algo?',
    respuesta: 'No. Nunca te vamos a cobrar por una vacante, ni por el examen, ni por el uniforme. Si alguien te pide dinero a nombre de Daystore, no es de Daystore: díselo a tu reclutador.',
  },
  {
    pregunta: '¿Me puedo postular a más de una vacante?',
    respuesta: 'Sí, a las que quieras. Cada una lleva su propio proceso y lo sigues por separado en Mis procesos.',
  },
  {
    pregunta: '¿Qué pasa si no quedo?',
    respuesta: 'Te lo decimos, no te dejamos esperando. Y te puedes volver a postular a otra vacante el mismo día: lo que ya nos contaste se queda en tu perfil.',
  },
  {
    pregunta: 'Cambié de número, ¿qué hago?',
    respuesta: 'Dile a tu reclutador en la sede cuál era tu número anterior y cuál es el nuevo. Nosotros lo cambiamos para que no pierdas tus procesos.',
  },
]
