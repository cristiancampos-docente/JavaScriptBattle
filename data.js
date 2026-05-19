// ============================================================
// data.js — Preguntas del JavaScript Battle
// Todas las preguntas del usuario, organizadas por categoría.
// ============================================================

// Tipos especiales de casilla (aplicados automáticamente por lógica en app.js):
//   'normal'       → pregunta estándar
//   'robo'         → otro equipo puede robar si el primero falla
//   'doble_o_nada' → si fallan pierden el doble; si aciertan ganan el doble
//   'muerte_subita'→ todos los equipos pueden responder a la vez
//   'explica'      → aunque respondan bien, deben explicar para recibir puntos

const CATEGORIES = [
  {
    name: 'Scope',
    questions: [
      {
        points: 100,
        special: 'normal',
        question: '¿Qué significa "scope" en JavaScript?',
        code: null,
        answer: 'El conjunto de variables accesibles desde un punto del código.',
        explanation: 'Scope determina desde dónde puedes "ver" una variable. Hay scope global, de función y de bloque.',
      },
      {
        points: 200,
        special: 'normal',
        question: '¿Puede usarse la variable x fuera del if?',
        code: `if (true) {
  let x = 10;
}
console.log(x);`,
        answer: 'No. Lanza ReferenceError.',
        explanation: 'let y const tienen scope de bloque {}. La variable x no existe fuera del if.',
      },
      {
        points: 300,
        special: 'robo',
        question: '¿Qué ocurre al ejecutar este código?',
        code: `function test() {
  var x = 10;
}
console.log(x);`,
        answer: 'ReferenceError: x is not defined',
        explanation: 'var tiene scope de función. x existe dentro de test() pero no afuera.',
      },
      {
        points: 500,
        special: 'muerte_subita',
        question: '¿Qué imprime este código y por qué?',
        code: `for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 100);
}`,
        answer: '3\n3\n3',
        explanation: 'var no tiene scope de bloque: la misma variable i es compartida. Para cuando ejecutan los callbacks, i ya vale 3. Con let imprimiría 0, 1, 2 porque cada iteración tiene su propia i.',
      },
    ],
  },

  {
    name: 'Async / Await',
    questions: [
      {
        points: 100,
        special: 'normal',
        question: '¿Qué devuelve fetch()?',
        code: null,
        answer: 'Una Promise',
        explanation: 'fetch() es asíncrono y devuelve una Promise que se resuelve con el objeto Response cuando llega la respuesta HTTP.',
      },
      {
        points: 200,
        special: 'normal',
        question: '¿Qué palabra clave se usa para esperar una Promise dentro de una async function?',
        code: null,
        answer: 'await',
        explanation: 'await pausa la ejecución de la async function hasta que la Promise se resuelva, sin bloquear el resto del programa.',
      },
      {
        points: 300,
        special: 'explica',
        question: '¿Qué devuelve realmente esta función al llamarla?',
        code: `async function test() {
  return 5;
}`,
        answer: 'Una Promise que se resuelve con el valor 5.',
        explanation: 'Toda async function siempre devuelve una Promise, incluso si haces return de un valor primitivo. El valor queda "envuelto" en la Promise.',
      },
      {
        points: 500,
        special: 'doble_o_nada',
        question: '¿En qué orden se imprime?',
        code: `console.log(1);
setTimeout(() => console.log(2), 0);
console.log(3);`,
        answer: '1\n3\n2',
        explanation: 'Aunque el delay es 0ms, setTimeout es asíncrono. El Event Loop primero vacía el call stack (1 y 3), y luego ejecuta los callbacks de la cola de mensajes (2).',
      },
    ],
  },

  {
    name: 'this',
    questions: [
      {
        points: 100,
        special: 'normal',
        question: '¿Qué es this en JavaScript?',
        code: null,
        answer: 'Una referencia al objeto contexto donde se ejecuta la función.',
        explanation: 'Su valor depende de CÓMO se llama la función, no de dónde se define. Es dinámico en funciones normales y estático (léxico) en arrow functions.',
      },
      {
        points: 200,
        special: 'normal',
        question: '¿Las arrow functions tienen su propio this?',
        code: null,
        answer: 'No. Heredan el this del scope donde fueron creadas.',
        explanation: 'A diferencia de las funciones normales, las arrow functions no tienen su propio this. Capturan el this del contexto exterior al momento de su creación.',
      },
      {
        points: 300,
        special: 'robo',
        question: '¿Qué imprime este código?',
        code: `const obj = {
  nombre: 'Ana',
  saludar() {
    console.log(this.nombre);
  }
};
obj.saludar();`,
        answer: '"Ana"',
        explanation: 'saludar es un método de obj, por lo que this dentro de él apunta a obj. obj.nombre es "Ana".',
      },
      {
        points: 500,
        special: 'explica',
        question: '¿Qué imprime y por qué?',
        code: `const obj = {
  nombre: 'Ana',
  saludar: () => {
    console.log(this.nombre);
  }
};
obj.saludar();`,
        answer: 'undefined',
        explanation: 'La arrow function captura el this del scope EXTERIOR al objeto (el módulo o el global). En el global, this.nombre no existe, así que es undefined. Las arrow functions NO sirven como métodos de objeto.',
      },
    ],
  },

  {
    name: 'Arreglos',
    questions: [
      {
        points: 100,
        special: 'normal',
        question: '¿Qué método de arreglo transforma cada elemento y devuelve un nuevo arreglo?',
        code: null,
        answer: '.map()',
        explanation: 'map() aplica una función a cada elemento y retorna un NUEVO arreglo con los resultados. No modifica el original.',
      },
      {
        points: 200,
        special: 'normal',
        question: '¿Qué contiene r?',
        code: `const nums = [1, 2, 3];
const r = nums.map(n => n * 2);`,
        answer: '[2, 4, 6]',
        explanation: 'map() multiplica cada elemento por 2 y devuelve un nuevo arreglo. nums no se modifica.',
      },
      {
        points: 300,
        special: 'robo',
        question: '¿Qué devuelve este reduce?',
        code: `[1, 2, 3].reduce((a, b) => a + b)`,
        answer: '6',
        explanation: 'reduce acumula los valores: (1+2)=3, (3+3)=6. Sin valor inicial, usa el primer elemento (1) como acumulador y empieza desde el segundo.',
      },
      {
        points: 500,
        special: 'muerte_subita',
        question: '¿Qué imprime?',
        code: `console.log([1, 2] + [3, 4]);`,
        answer: '"1,23,4"',
        explanation: 'El operador + con arreglos los convierte a strings primero: "1,2" + "3,4" = "1,23,4". ¡No hace concatenación de arreglos! Para combinar arreglos usa spread: [...[1,2], ...[3,4]].',
      },
    ],
  },

  {
    name: 'Objetos',
    questions: [
      {
        points: 100,
        special: 'normal',
        question: '¿De qué dos formas puedes acceder a una propiedad de un objeto?',
        code: null,
        answer: 'obj.propiedad  o  obj["propiedad"]',
        explanation: 'La notación de punto es más legible. La de corchetes es necesaria cuando el nombre de la propiedad está en una variable o tiene caracteres especiales.',
      },
      {
        points: 200,
        special: 'normal',
        question: '¿Qué hace el spread operator (...) con un objeto?',
        code: null,
        answer: 'Copia sus propiedades en otro objeto (copia superficial).',
        explanation: 'const copia = { ...original } crea un nuevo objeto con las mismas propiedades. Es una copia "shallow": las propiedades que son objetos siguen siendo referencias.',
      },
      {
        points: 300,
        special: 'explica',
        question: '¿Qué vale a.x al final?',
        code: `const a = { x: 1 };
const b = a;
b.x = 5;
console.log(a.x);`,
        answer: '5',
        explanation: 'Los objetos se asignan por REFERENCIA. b y a apuntan al MISMO objeto en memoria. Modificar b.x modifica el objeto, y a.x refleja el cambio.',
      },
      {
        points: 500,
        special: 'doble_o_nada',
        question: '¿Qué imprime?',
        code: `console.log({} == {});`,
        answer: 'false',
        explanation: 'Dos objetos literales son OBJETOS DISTINTOS en memoria, aunque parezcan iguales. El operador == (y ===) compara referencias, no contenido. Son dos objetos en diferentes posiciones de memoria.',
      },
    ],
  },

  {
    name: 'Errores',
    questions: [
      {
        points: 100,
        special: 'normal',
        question: '¿Qué hace try/catch?',
        code: null,
        answer: 'try ejecuta código que puede fallar; catch captura el error si ocurre.',
        explanation: 'Sin try/catch, un error detiene toda la ejecución. Con él, puedes manejar el fallo de forma controlada y responder algo al usuario.',
      },
      {
        points: 200,
        special: 'normal',
        question: '¿Qué tipo de error aparece si usas una variable que no existe?',
        code: null,
        answer: 'ReferenceError',
        explanation: 'ReferenceError ocurre cuando JS no puede encontrar la variable en ningún scope de la cadena.',
      },
      {
        points: 300,
        special: 'robo',
        question: '¿Qué error ocurre?',
        code: `const x = 5;
x = 10;`,
        answer: 'TypeError: Assignment to constant variable.',
        explanation: 'const no permite reasignación. Si necesitas cambiar el valor, usa let.',
      },
      {
        points: 500,
        special: 'muerte_subita',
        question: '¿Qué error ocurre y por qué?',
        code: `console.log(nombre);
let nombre = "Ana";`,
        answer: 'ReferenceError: Cannot access "nombre" before initialization',
        explanation: 'let tiene hoisting pero cae en la Temporal Dead Zone (TDZ). La variable existe en el scope pero no puede usarse antes de su declaración. Con var imprimiría undefined (hoisting sin TDZ).',
      },
    ],
  },

  {
    name: 'Closures',
    questions: [
      {
        points: 100,
        special: 'normal',
        question: '¿Qué es un closure?',
        code: null,
        answer: 'Una función que recuerda las variables del scope donde fue creada.',
        explanation: 'Aunque la función exterior haya terminado, la función interna mantiene una referencia viva a las variables de ese scope.',
      },
      {
        points: 200,
        special: 'normal',
        question: '¿Puede una función recordar variables de su función exterior después de que ésta termine?',
        code: null,
        answer: 'Sí. Eso es exactamente un closure.',
        explanation: 'JavaScript mantiene las variables en memoria mientras exista alguna función que las referencie, aunque el scope original haya cerrado.',
      },
      {
        points: 300,
        special: 'explica',
        question: '¿Qué hace esta función?',
        code: `function crear() {
  let x = 0;
  return () => ++x;
}`,
        answer: 'Devuelve una función que incrementa y retorna x cada vez que se llama.',
        explanation: 'La arrow function retornada hace closure sobre x. Cada llamada incrementa la misma variable x que "vive" en el closure.',
      },
      {
        points: 500,
        special: 'doble_o_nada',
        question: '¿Qué imprime?',
        code: `function outer() {
  let contador = 0;
  return function inner() {
    contador++;
    return contador;
  };
}

const fn = outer();
console.log(fn());
console.log(fn());`,
        answer: '1\n2',
        explanation: 'outer() se ejecutó una vez y terminó, pero inner mantiene una referencia viva a contador gracias al closure. Cada llamada a fn() incrementa el mismo contador. Por eso imprime 1 y luego 2.',
      },
    ],
  },
];

// Paleta de colores para equipos (índice → color CSS)
const TEAM_COLORS = [
  '#f7c948', // amarillo
  '#58a6ff', // azul
  '#3fb950', // verde
  '#f85149', // rojo
  '#bc8cff', // morado
  '#ffa657', // naranja
];

// Nombres por defecto para los equipos
const DEFAULT_TEAM_NAMES = [
  'Closure',
  'Callback',
  'Promise',
  'Undefined',
];
