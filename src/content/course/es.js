// Curso de dibujo: texto en español
export default {
  title: 'Curso de dibujo',
  intro: 'Siete módulos y 24 lecciones: desde qué lápiz elegir, pasando por las proporciones, la perspectiva y la luz, hasta un dibujo completo que cuenta una historia. Cada lección tiene una parte breve de teoría, un ejercicio para papel de verdad y un pequeño test. Algunas tienen además un ejercicio interactivo. Cada paso da puntos de habilidad a Jazmín, y cada módulo terminado da una moneda de oro.',
  credit: 'Este curso sigue la estructura y los principios del libro «Drawing for the Absolute Beginner», de Mark y Mary Willenbrink (North Light Books, 2006). Los textos y ejercicios están contados de nuevo y adaptados para este librojuego. Para las demostraciones e ilustraciones completas, busca el libro original.',
  modules: {
    m0: { title: 'Materiales', desc: 'Lo que necesitas antes de empezar. Pocas cosas, pero las adecuadas.' },
    m1: { title: 'Bocetar y dibujar', desc: 'El boceto es una pregunta; el dibujo, una respuesta. Cuatro maneras de preguntar.' },
    m2: { title: 'Principios del buen dibujo', desc: 'Dibujar bien es mirar bien: formas, proporciones, ángulos, perspectiva.' },
    m3: { title: 'Valores', desc: 'Claro y oscuro: con ellos se hacen el volumen, el ánimo y la luz.' },
    m4: { title: 'Práctica: el mundo alrededor', desc: 'Naturaleza, texturas, animales y personas, paso a paso.' },
    m5: { title: 'Composición', desc: 'Cómo ordenar las cosas para guiar la mirada del espectador.' },
    m6: { title: 'A dibujar', desc: 'Dos proyectos que reúnen todo lo aprendido.' }
  },
  lessons: {
    pencils: {
      title: 'Los lápices',
      intro: 'Un lápiz parece sencillo, pero cada uno tiene su carácter. La mina puede ser de grafito, carbón o carbono, y su dureza decide lo clara u oscura que será la línea.',
      points: [
        'H significa duro: una línea clara y fina que conserva la punta mucho tiempo. B significa blando: una línea oscura y densa que se emborrona con facilidad. HB y F están en medio.',
        'No necesitas veinte lápices. Con tres basta: 4H para las líneas guía suaves, HB para el dibujo principal y 4B para las zonas más oscuras.',
        'El grafito se borra con facilidad, pero el blando también mancha. El carbón y el carbono dan un negro más intenso, manchan todavía más y cuestan de borrar.',
        'Una punta afilada da una línea fina. El sacapuntas es lo más rápido; con un cúter y papel de lija descubres más grafito para trazos anchos.'
      ],
      steps: [
        'Toma todos los lápices que tengas y dibuja con cada uno un cuadradito apretando igual.',
        'Ordena los cuadraditos del más claro al más oscuro y escribe la dureza debajo.',
        'Marca con cinta de color el extremo de los tres lápices que más usarás, para no tener que buscar la etiqueta.'
      ],
      tip: 'Un lápiz blando es como mi voz cuando canto fado: grave, oscura, y deja huella en todo. Guárdalo para el final.',
      quiz: [{ q: '¿Qué lápiz da la línea más oscura y blanda?', options: ['4H', 'HB', '4B'] }]
    },
    paper: {
      title: 'Papel, gomas y tablero',
      intro: 'El papel y la goma son los aliados silenciosos del lápiz. Una buena base te permite apretar, borrar y no tener miedo.',
      points: [
        'El cuaderno de bocetos es para pruebas y apuntes rápidos; el papel de dibujo más grueso (unos 190 g/m²) es para obras terminadas. Elige papel sin ácido para que no amarillee.',
        'La textura del papel se llama grano. Un grano medio agarra bien el grafito y es el mejor para empezar.',
        'La goma moldeable se presiona contra el papel en lugar de frotarla, y casi no deja migas. La goma blanca de vinilo quita las líneas rebeldes, y la plantilla de borrar protege las zonas vecinas.',
        'No borres con la gomita del final del lápiz: suele emborronar y manchar. Pon un tablero duro y liso bajo el papel y una hoja limpia bajo la mano.'
      ],
      steps: [
        'Recorta una plantilla de borrar en cartulina fina: una tarjeta con varias ranuras pequeñas de distintas formas.',
        'Haz un rayado denso con un lápiz blando y borra una estrella a través de la plantilla.',
        'Con la goma moldeable, «saca» manchas claras del rayado presionando, como si dibujaras con la goma.'
      ],
      tip: 'La goma es un pincel de luz. Yo pinto mis nubes con ella.',
      quiz: [{ q: '¿Cuál es la manera más suave de usar la goma moldeable?', options: ['Frotarla fuerte de un lado a otro', 'Presionarla contra el papel', 'Mojarla con agua'] }]
    },
    grip: {
      title: 'Cómo sujetar el lápiz',
      intro: 'Cada agarre da una línea distinta. Una mano suelta dibuja suelto; una mano firme dibuja con precisión.',
      points: [
        'Para líneas anchas y sueltas, sujeta el lápiz por arriba, casi tumbado, y mueve todo el brazo desde el hombro, no solo la muñeca.',
        'Para líneas finas y precisas, sujétalo como para escribir, con la punta afilada y la mano apoyada suavemente en el papel.',
        'La presión decide el valor: poca presión, línea clara; mucha presión, línea oscura. Practica los pasos de una a otra.',
        'Empieza suelto y ligero, y afina la línea hacia el final, cuando ya sepas dónde debe ir.'
      ],
      steps: [
        'Llena media hoja con arcos largos moviendo el brazo desde el hombro, con el lápiz sujeto por arriba.',
        'En la otra mitad, escribe tu nombre diez veces, cada vez con menos presión.',
        'Traza una línea que empiece muy clara y termine en su tono más oscuro.'
      ],
      tip: 'Si te duele la muñeca, es que dibujas con la muñeca. Dibuja con el hombro, con todo el cuerpo, como en el tango.',
      quiz: [{ q: '¿Cómo se hacen líneas anchas y sueltas?', options: ['Con el lápiz como para escribir', 'Con el lápiz sujeto por arriba y moviendo el hombro', 'Solo con los dedos'] }]
    },
    structural: {
      title: 'El boceto estructural',
      intro: 'El boceto estructural es el esqueleto del dibujo. Pregunta: ¿dónde está cada cosa y qué tamaño tiene? Las luces y las sombras vienen después.',
      points: [
        'Dibuja suave, con un lápiz duro, para poder corregir.',
        'Busca la colocación y las proporciones de los elementos, no los detalles.',
        'Las líneas guía horizontales y verticales alinean las partes entre sí.',
        'El boceto estructural es además un estupendo calentamiento antes de algo más serio.'
      ],
      steps: [
        'Pon tres objetos sobre la mesa: una taza, una manzana y un libro.',
        'Con un 4H, traza solo sus formas básicas y su posición relativa. Sin sombras.',
        'Comprueba con una línea guía horizontal: ¿cuál está más alto y cuál más bajo?'
      ],
      tip: 'Primero el esqueleto, luego la piel. Nadie le pone un abrigo al aire.',
      quiz: [{ q: '¿Qué es lo más importante en un boceto estructural?', options: ['Las sombras y los brillos', 'La colocación y las proporciones', 'La firma'] }]
    },
    'values-sketch': {
      title: 'Boceto de valores y en blanco y negro',
      intro: 'El boceto de valores se olvida de las líneas y mira la luz y la sombra. El de blanco y negro va más lejos: solo negro puro y blanco puro.',
      points: [
        'Entorna los ojos: las líneas desaparecen y quedan manchas de luz y de sombra.',
        'Trabaja por capas: deja blancas las zonas más claras, pon un tono general suave, luego los valores medios y por último los oscuros.',
        'En el boceto en blanco y negro (claroscuro) no hay contornos ni grises. La forma se construye solo con manchas negras y blancas.',
        'Pon una hoja bajo la mano para no emborronar el dibujo.'
      ],
      steps: [
        'Coloca un objeto junto a la ventana y entorna los ojos hasta ver solo 3 o 4 manchas.',
        'Haz un boceto de valores por capas en 10 minutos.',
        'Haz lo mismo solo en blanco y negro, rellenando los oscuros con el lápiz blando.'
      ],
      tip: 'Prueba «entornar los ojos» con mis cuadros. Verás que, por debajo, cada uno es un boceto en blanco y negro.',
      quiz: [{ q: '¿Qué no tiene sitio en un boceto en blanco y negro?', options: ['Las manchas negras', 'Los grises medios y los contornos', 'El papel blanco'] }]
    },
    'contour-sketch': {
      title: 'Boceto de contorno y combinaciones',
      intro: 'El boceto de contorno describe la forma solo con línea, como un alambre doblado por sus bordes. Los dibujos más fuertes suelen combinar varios enfoques.',
      points: [
        'Llevas una sola línea, despacio, por el borde exterior y los bordes interiores de la forma.',
        'El grosor de la línea puede hablar: más gruesa en la sombra o delante, más fina en la luz o detrás.',
        'Puedes empezar con un boceto estructural y convertirlo en un dibujo de valores, en blanco y negro o de contorno.',
        'Para mantener limpio el papel, calca la estructura en una hoja nueva contra una ventana o sobre una caja de luz.'
      ],
      steps: [
        'Haz un boceto estructural de tu zapato.',
        'Pon una hoja nueva encima, contra la ventana, y calca solo el contorno con una línea segura.',
        'Engrosa las líneas del lado de la sombra.'
      ],
      tip: 'Cuando una línea sabe de dónde viene y adónde va, no necesita sombra.',
      quiz: [{ q: '¿Cómo pasas un boceto estructural a una hoja limpia?', options: ['Contra una ventana o con una caja de luz', 'Con la goma', 'Con tijeras'] }]
    },
    shapes: {
      title: 'Formas básicas',
      intro: 'Todo lo complejo está hecho de formas sencillas. Un ojo que ve círculos, cuadrados y triángulos en lugar de «gato» o «casa» dibuja con más precisión.',
      points: [
        'Las formas planas son el círculo, el cuadrado y el triángulo. Los volúmenes son la esfera, el cubo, el cilindro y el cono.',
        'Empieza cada dibujo por las formas más grandes y luego divídelas en otras más pequeñas.',
        'No pienses en el nombre del objeto. Piensa en su forma.',
        'Las formas son líneas guía suaves que luego borras o escondes bajo los valores.'
      ],
      steps: [
        'Dibuja una tetera, un gato y un árbol solo con formas básicas.',
        'Pon una foto boca abajo y dibújala sin pensar en lo que es.',
        'Compara: ¿qué dibujo es más preciso?'
      ],
      tip: 'Un gato son dos peras y un triángulo. Pero no se lo digas.',
      quiz: [{ q: '¿Qué tienes que ver para dibujar con más precisión?', options: ['El nombre del objeto', 'Las formas básicas', 'El color del fondo'] }]
    },
    proportions: {
      title: 'Proporciones y ángulos',
      intro: 'Un dibujo creíble empieza con proporciones correctas. No mides centímetros: mides cuántas veces cabe una cosa en otra.',
      points: [
        'Estira el brazo del todo, cierra un ojo y «mide» una parte del objeto entre la punta del lápiz y el pulgar.',
        'Compara: ¿cuántas veces cabe la altura en la anchura? Lleva esa misma relación al dibujo.',
        'Para los ángulos, inclina el lápiz siguiendo el borde del objeto, mantén la inclinación y trasládala al dibujo.',
        'Con una foto también puedes medir con un compás de puntas, o con un compás de proporciones si quieres ampliar.'
      ],
      steps: [
        'Mide con el lápiz la altura y la anchura de una taza. ¿Cuál es mayor y cuántas veces?',
        'Dibuja la taza marcando primero esas relaciones con rayitas.',
        'Mide el ángulo del tejado de un edificio de enfrente y trasládalo.'
      ],
      tip: 'El brazo tiene que estar bien estirado. Si lo doblas, las proporciones se escapan, como mis ojos cuando me dibujaba la abuela.',
      quiz: [{ q: '¿Por qué hay que estirar del todo el brazo al medir con el lápiz?', options: ['Para no cansarse', 'Para que la distancia al ojo sea siempre la misma', 'Queda más bonito'] }]
    },
    persp1: {
      title: 'Perspectiva: horizonte y un punto',
      intro: 'La perspectiva crea la ilusión de profundidad. La perspectiva lineal usa líneas que se juntan en la distancia.',
      points: [
        'El horizonte está a la altura de tus ojos. Si te agachas, baja; si te subes a una silla, sube.',
        'Las líneas paralelas que se alejan de ti se encuentran en un punto de fuga sobre el horizonte.',
        'En la perspectiva de un punto miras el objeto de frente: su cara delantera no se deforma y la profundidad huye hacia un solo punto.',
        'Los objetos por encima del horizonte los ves desde abajo; los de debajo, desde arriba.'
      ],
      steps: [
        'Traza un horizonte y un punto de fuga cerca del centro.',
        'Dibuja tres cajas: por encima del horizonte, sobre él y por debajo, uniendo sus esquinas con el punto.',
        'Dibuja una calle o un pasillo con un solo punto de fuga.'
      ],
      tip: 'Mueve el horizonte en el ejercicio y mira cómo giran las cajas. La perspectiva depende de dónde estás tú.',
      quiz: [{ q: '¿Dónde está el horizonte?', options: ['Siempre en el centro de la hoja', 'A la altura de tus ojos', 'Arriba del todo de la hoja'] }]
    },
    persp2: {
      title: 'Dos y tres puntos de fuga',
      intro: 'Cuando miras la esquina de un edificio, sus bordes horizontales huyen en dos direcciones, hacia dos puntos de fuga.',
      points: [
        'Con dos puntos, las verticales siguen verticales y las horizontales van a izquierda y derecha hacia los puntos.',
        'Puntos muy juntos dan una perspectiva fuerte y dramática, y el objeto parece cerca. Puntos separados hacen que el objeto parezca tranquilo y lejano.',
        'Un tercer punto, arriba o abajo, aparece cuando miras hacia lo alto de un edificio o hacia abajo desde una altura. Entonces también las verticales convergen.',
        'Aunque el horizonte quede oculto detrás de algo, sigue existiendo. Prolonga las líneas paralelas y lo encontrarás.'
      ],
      steps: [
        'Dibuja una caja con dos puntos muy separados, incluso fuera de la hoja.',
        'Dibuja la misma caja con los puntos juntos y compara la sensación.',
        'Esboza un edificio alto visto desde abajo, con un tercer punto muy por encima.'
      ],
      tip: 'Los puntos de fuga suelen vivir fuera de la hoja. Pega tu hoja sobre otra más grande y ponlos allí.',
      quiz: [{ q: '¿Qué pasa cuando los dos puntos están muy juntos?', options: ['El objeto parece lejano y plano', 'La perspectiva se vuelve fuerte y el objeto parece cerca', 'No cambia nada'] }]
    },
    atmosphere: {
      title: 'Perspectiva atmosférica',
      intro: 'El aire entre nosotros y las cosas lejanas funciona como un velo fino. Por eso lo lejano es más claro, más suave y con menos detalle.',
      points: [
        'Los objetos cercanos tienen mucho contraste, oscuros intensos y bordes nítidos.',
        'Los objetos lejanos son más pálidos, con menos contraste y bordes difuminados.',
        'Con el lápiz eso significa: presión fuerte y detalles delante, presión ligera y simplificación detrás.',
        'Combínala con la perspectiva lineal y el espacio se vuelve profundo.'
      ],
      steps: [
        'Dibuja tres colinas, una detrás de otra.',
        'Haz la de delante más oscura y con hierba, la del medio más clara y la del fondo apenas visible.',
        'Añade un árbol nítido delante y un árbol lejano que sea solo una mancha.'
      ],
      tip: 'Mira por la mañana el cuenco de colinas sobre Samodívets: cada colina es un paso más clara que la anterior.',
      quiz: [{ q: '¿Cómo se ven los objetos lejanos?', options: ['Más oscuros y nítidos', 'Más claros y con menos detalle', 'Igual que los cercanos'] }]
    },
    ellipses: {
      title: 'Elipses y reflejos',
      intro: 'Un círculo visto en perspectiva se convierte en elipse. Tazas, tarros, ruedas y jarrones están llenos de elipses.',
      points: [
        'Cuanto más cerca de la altura de los ojos está un círculo, más estrecha es la elipse. Justo a la altura de los ojos se convierte en una línea recta.',
        'La elipse es simétrica y tiene extremos suaves y redondeados, nunca esquinas en punta.',
        'Un truco práctico: dibuja un cuadrado en perspectiva y encaja la elipse dentro.',
        'En agua tranquila el reflejo es una imagen en espejo justo debajo del objeto; con olas se rompe en franjas.'
      ],
      steps: [
        'Dibuja una taza de lado y observa que la elipse de arriba es más estrecha que la base.',
        'Traza cinco elipses seguidas, desde casi un círculo hasta casi una línea.',
        'Dibuja una barca y su reflejo en agua tranquila, y luego con olas.'
      ],
      tip: 'La elipse no tiene extremos afilados. Lo afilado me lo guardo para la lengua.',
      quiz: [{ q: '¿Qué le pasa a la elipse de una taza cuando la subes a la altura de los ojos?', options: ['Se ensancha', 'Se estrecha hasta casi una línea', 'Se vuelve un cuadrado'] }]
    },
    contrast: {
      title: 'Contraste y escala de valores',
      intro: 'El valor es lo claro u oscuro que es algo. El contraste es la diferencia entre valores. Sin contraste, el dibujo queda pálido y plano.',
      points: [
        'El contraste más fuerte está donde lo más claro toca lo más oscuro.',
        'Los valores son relativos: el mismo gris parece más oscuro junto al blanco y más claro junto al negro.',
        'Hazte una escala del blanco al negro y compárala con el modelo mirando a través de agujeritos hechos en ella.',
        'Empieza dejando blancas las zonas más claras, busca luego los oscuros que las rodean y termina con los valores medios.'
      ],
      steps: [
        'Dibuja un rectángulo, divídelo en 7 casillas y rellénalas del blanco al negro.',
        'Haz un agujerito en cada casilla y compara a través de ellos los valores de un objeto.',
        'Dibuja una taza blanca sobre fondo oscuro y una taza oscura sobre fondo claro.'
      ],
      tip: 'Mis palomas blancas brillan porque alrededor está oscuro. La luz se dibuja con oscuridad.',
      quiz: [{ q: '¿Por qué el mismo gris parece distinto sobre blanco y sobre negro?', options: ['Porque los valores son relativos', 'Por el lápiz', 'No parece distinto'] }]
    },
    strokes: {
      title: 'Trazos: cómo se hacen los valores',
      intro: 'Con un lápiz no puedes verter pintura. El valor se hace con líneas, y la manera de ponerlas cuenta la historia de la superficie.',
      points: [
        'El rayado paralelo es sencillo y limpio. La densidad y la presión deciden el valor.',
        'El rayado cruzado añade una segunda capa en otro ángulo para un valor más oscuro.',
        'Los trazos de ida y vuelta, sin levantar el lápiz, son rápidos y suaves. Puntos, circulitos y garabatos dan textura.',
        'La dirección de los trazos sigue al objeto: la veta de la madera, la curva del lomo de un gato.'
      ],
      steps: [
        'Haz seis cuadraditos con trazos distintos: paralelos, cruzados, de ida y vuelta, puntos, circulitos y garabatos.',
        'Repite cada uno con un 4H, un HB y un 4B.',
        'Dibuja una manzana con trazos que sigan su curva.'
      ],
      tip: 'Los trazos son como los pasos del tango: la dirección lo es todo.',
      quiz: [{ q: '¿Hacia dónde van los trazos al dibujar madera?', options: ['Siempre en horizontal', 'Siguiendo la veta', 'Como salga'] }]
    },
    light: {
      title: 'Luz y sombra',
      intro: 'Para que un dibujo convenza tienes que saber de dónde viene la luz. Ella decide dónde va cada zona clara y cada zona oscura.',
      points: [
        'La fuente de luz es el sol, una lámpara o una ventana. Normalmente la luz viene de arriba.',
        'El brillo es el punto más claro, donde la luz rebota en el objeto.',
        'La sombra propia es el lado oscuro del propio objeto. La sombra proyectada es la que el objeto arroja sobre otra superficie.',
        'La luz reflejada rebota en la mesa y aclara un poco la sombra por abajo. La sombra proyectada es más oscura justo al lado del objeto.'
      ],
      steps: [
        'Pon una pelota o una naranja bajo una lámpara.',
        'Señala con letras: brillo, sombra propia, luz reflejada, sombra proyectada.',
        'Dibújala, luego mueve la lámpara y vuelve a dibujarla.'
      ],
      tip: 'Arrastra el sol en el ejercicio. La sombra siempre huye de la luz, como un gato del agua.',
      quiz: [{ q: '¿Dónde está la parte más oscura de la sombra proyectada?', options: ['Lo más lejos del objeto', 'Donde el objeto toca la superficie', 'Es igual en todas partes'] }]
    },
    nature: {
      title: 'Nubes, hierba y árboles',
      intro: 'A la naturaleza no le gustan las líneas rectas. Las nubes y las hojas se dibujan más con manchas y ritmo que con contorno.',
      points: [
        'Nubes: oscurece el cielo a su alrededor y déjalas blancas; dales forma a sus bordes con la goma.',
        'Hierba: trazos cortos de abajo arriba, densos y oscuros delante, escasos y claros detrás.',
        'Árbol de hoja ancha: primero la silueta y las grandes masas de follaje, luego luz y sombra sobre las masas, no hoja por hoja.',
        'Conífera: una silueta triangular de ramas en zigzag, más oscuras hacia el tronco.'
      ],
      steps: [
        'Dibuja un cielo con tres nubes, formando sus bordes claros con la goma.',
        'Dibuja una franja de hierba que se pierde a lo lejos.',
        'Dibuja un árbol de hoja ancha y una conífera sobre una colina.'
      ],
      tip: 'No dibujes las hojas. Dibuja el viento entre ellas.',
      quiz: [{ q: '¿Cómo dibujas la copa de un árbol de hoja ancha?', options: ['Hoja por hoja', 'En grandes masas de luz y sombra', 'Solo con el contorno'] }]
    },
    textures: {
      title: 'Texturas: ladrillo, piedra, madera, rocas',
      intro: 'La textura le dice al espectador qué sentiría bajo los dedos. Lo áspero, lo liso y lo agrietado se dibujan de maneras distintas.',
      points: [
        'Ladrillos: hileras desplazadas medio ladrillo. No dibujes todos; deja que algunos se pierdan en la luz.',
        'Piedra: formas irregulares con juntas oscuras y bordes superiores claros.',
        'Madera: trazos siguiendo la veta, con nudos y grietas.',
        'Rocas: piensa en ellas como cajas de caras planas. Arriba clara, lados más oscuros y grietas negras.'
      ],
      steps: [
        'Dibuja cuatro cuadrados: ladrillo, piedra, madera y roca.',
        'Usa un tipo de trazo distinto para cada uno.',
        'Dibuja una valla o un muro viejo que combine dos texturas.'
      ],
      tip: 'Toca la cosa antes de dibujarla. La mano recuerda mejor que el ojo.',
      quiz: [{ q: '¿Cuál es la mejor manera de pensar en una roca?', options: ['Como una esfera', 'Como una caja de caras planas', 'Como una línea'] }]
    },
    animals: {
      title: 'Animales: de los círculos al pelaje',
      intro: 'Los animales se mueven, así que empieza por las formas sencillas y el gesto. El pelaje va al final.',
      points: [
        'Un gato de frente: un círculo para la cabeza, triángulos para las orejas. Los ojos están más abajo de lo que crees.',
        'De perfil: un óvalo para el cuerpo, un círculo para la cabeza, líneas para las patas. Comprueba las proporciones: ¿cuántas cabezas mide el cuerpo?',
        'Perros, vacas, cisnes: cada animal tiene sus formas básicas. Búscalas primero.',
        'El pelaje se dibuja con trazos cortos en la dirección en que crece, más oscuros en las sombras.'
      ],
      steps: [
        'Dibuja 5 gestos rápidos de un animal (gato, perro o pájaro), de 30 segundos cada uno.',
        'Elige uno y constrúyelo con formas básicas.',
        'Termínalo con trazos que sigan la dirección del pelo o de las plumas.'
      ],
      tip: 'Mis gatos nunca posan. Por eso los dibujo cuando duermen.',
      quiz: [{ q: '¿Por dónde empiezas el dibujo de un animal?', options: ['Por el pelaje', 'Por las formas básicas y el gesto', 'Por los ojos'] }]
    },
    figure: {
      title: 'La figura humana',
      intro: 'Las personas son distintas, pero sus cuerpos siguen proporciones comunes. La unidad de medida es la cabeza.',
      points: [
        'Un adulto mide unas siete cabezas y media. Las piernas son casi la mitad de la altura.',
        'Los brazos, caídos, llegan a la mitad del muslo, y los codos quedan a la altura de la cintura.',
        'Un niño pequeño mide unas cuatro o cinco cabezas: la cabeza es grande en relación con el cuerpo. Con los años el cuerpo la alcanza.',
        'Empieza por la línea de acción y formas sencillas para la cabeza, el tórax y la pelvis; después añade brazos y piernas.'
      ],
      steps: [
        'Dibuja una figura con óvalos y cilindros, de 7,5 cabezas de alto, marcando las cabezas con rayitas.',
        'A su lado, dibuja un niño de 5 cabezas.',
        'A partir de una foto, dibuja a alguien caminando, empezando por la línea de acción.'
      ],
      tip: 'Siéntate en un café y dibuja a la gente. Son los mejores modelos, porque no saben que posan.',
      quiz: [{ q: '¿Cuántas cabezas mide más o menos un adulto?', options: ['Cuatro', 'Siete y media', 'Doce'] }]
    },
    face: {
      title: 'La cara',
      intro: 'La mayoría de las caras tienen proporciones parecidas; la diferencia está en los rasgos. Si el esquema es correcto, el parecido llega más fácil.',
      points: [
        'Los ojos están a la mitad de la altura de la cabeza. Entre ellos cabe otro ojo, y la cara mide unos cinco ojos de ancho.',
        'La base de la nariz está a medio camino entre los ojos y la barbilla; la boca, a un tercio de la nariz a la barbilla.',
        'Las orejas van entre la línea de las cejas y la base de la nariz.',
        'En un niño, los ojos quedan por debajo de la mitad y la frente es grande. En una persona mayor, la nariz y las orejas parecen más grandes y la barbilla más larga.'
      ],
      steps: [
        'Dibuja un óvalo y las líneas guía de la lección.',
        'Dibújate en el espejo siguiendo esas líneas.',
        'Dibuja la misma cara de niño y de persona mayor.'
      ],
      tip: 'El espejo es el maestro más honrado. Mira también tu dibujo en el espejo: los errores saltan a la vista.',
      quiz: [{ q: '¿Dónde están los ojos de un niño?', options: ['Un poco por debajo de la mitad de la cabeza', 'Arriba del todo', 'Justo debajo de la nariz'] }]
    },
    arranging: {
      title: 'Ordenar los elementos',
      intro: 'Una buena composición se planea. Guía al espectador por el cuadro y no lo deja indiferente.',
      points: [
        'La simetría es ordenada, pero a menudo aburrida. La asimetría parece más viva y natural.',
        'Divide la hoja en nueve partes iguales y coloca los elementos principales cerca de los puntos de cruce.',
        'No partas el cuadro justo por la mitad con el horizonte.',
        'Antes del dibujo grande, haz varios bocetos pequeños (miniaturas) con distintas distribuciones de luz y sombra.'
      ],
      steps: [
        'Haz 4 miniaturas del tamaño de una caja de cerillas del mismo paisaje.',
        'En cada una, cambia de sitio el motivo principal y el horizonte.',
        'Elige la mejor y dibújala en grande.'
      ],
      tip: 'Pon la cuadrícula sobre mis cuadros. Verás que hasta una salvaje sigue algunas reglas cuando nadie mira.',
      quiz: [{ q: '¿Por qué una composición asimétrica suele funcionar mejor?', options: ['Parece más viva y natural', 'Es más fácil de dibujar', 'No funciona mejor'] }]
    },
    elements: {
      title: 'Número de elementos, encuadre y tangentes',
      intro: 'Las decisiones pequeñas cambian mucho: cuántas cosas hay, dónde las corta el marco y dónde se tocan.',
      points: [
        'Un número impar de elementos (tres, cinco) suele ser más interesante que uno par: la mirada da vueltas en vez de saltar entre dos cosas.',
        'Con un marco de cartón o con los dedos eliges el encuadre antes de empezar. El formato horizontal es tranquilo; el vertical, alto y dramático.',
        'Las líneas que guían (un camino, una valla, un río) meten la mirada en el cuadro. Cuida que no la saquen fuera.',
        'Una tangente es un encuentro desafortunado de dos líneas o formas, como un árbol justo en la esquina de una casa. Sepáralas o superponlas.'
      ],
      steps: [
        'Hazte un visor: una cartulina con una ventana rectangular.',
        'Mira la habitación a través de él y dibuja tres encuadres distintos.',
        'Dibuja un paisaje con un camino que lleve a tres árboles, sin ninguna tangente.'
      ],
      tip: 'Si dos cosas se tocan en el borde, sepáralas o deja que se abracen de verdad. El roce a medias confunde.',
      quiz: [{ q: '¿Qué es una tangente en composición?', options: ['Una línea que guía la mirada', 'Un encuentro desafortunado de dos líneas o formas', 'Un tipo de lápiz'] }]
    },
    'still-life': {
      title: 'Un bodegón de principio a fin',
      intro: 'El bodegón es el mejor maestro: los objetos no se mueven y la luz se controla con facilidad.',
      points: [
        'Coloca 3 objetos de formas y texturas distintas, por ejemplo una jarra metálica, una fruta y un paño doblado.',
        'Una lámpara de lado da sombras claras.',
        'Orden de trabajo: miniatura, boceto estructural, valores de claro a oscuro y, al final, detalles y texturas.',
        'El metal refleja todo lo que lo rodea: contraste fuerte, brillos afilados, reflejos oscuros.'
      ],
      steps: [
        'Haz una miniatura y elige la composición.',
        'Haz un boceto estructural con un 4H y comprueba las proporciones con el lápiz.',
        'Pon los valores por capas y termina «sacando» los brillos con la goma.'
      ],
      tip: 'Pon en el bodegón un objeto que quieras. Se notará.',
      quiz: [{ q: '¿Qué va al final en un bodegón?', options: ['El boceto estructural', 'Los detalles y los brillos', 'La miniatura'] }]
    },
    landscape: {
      title: 'Un paisaje que cuenta una historia',
      intro: 'Un paisaje es un lugar, pero un buen paisaje es también una historia: ¿qué pasó aquí y qué va a pasar?',
      points: [
        'Elige un motivo principal y dale su sitio en los tercios.',
        'Usa la perspectiva atmosférica: oscuro y nítido delante, claro y suave detrás.',
        'Añade una pequeña historia: huellas en la nieve, una bicicleta olvidada, una ventana encendida.',
        'En una marina, pon el horizonte bajo o alto, pero no en el medio. El agua repite el color del cielo, solo un poco más oscuro.'
      ],
      steps: [
        'Haz tres miniaturas del mismo lugar, cada una con una historia distinta.',
        'Dibuja la elegida pasando por todas las capas del curso.',
        'Enséñasela a alguien y pregúntale qué historia ve.'
      ],
      tip: 'Pinté Samodívets con partituras y cartas porque mi pueblo me canta. ¿Qué canta tu lugar?',
      quiz: [{ q: '¿Cómo refuerzas la profundidad en un paisaje?', options: ['Con los mismos valores en todas partes', 'Con perspectiva atmosférica: oscuro delante, claro detrás', 'Con más marcos'] }]
    }
  }
}
