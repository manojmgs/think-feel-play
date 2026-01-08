import { MultiLangQuestion } from '../multiLangQuestions';

export const logicQuestions: MultiLangQuestion[] = [
  // ==================== EASY (5-8 Years) ====================
  {
    id: 'logic-easy-1',
    story: {
      en: 'Look at the pattern carefully.',
      es: 'Mira el patrón cuidadosamente.',
      hi: 'पैटर्न को ध्यान से देखें।',
    },
    question: {
      en: 'What comes next? 🔴 🔵 🔴 ❓',
      es: '¿Qué sigue? 🔴 🔵 🔴 ❓',
      hi: 'आगे क्या आएगा? 🔴 🔵 🔴 ❓',
    },
    options: [
      {
        text: { en: 'Blue Circle', es: 'Círculo Azul', hi: 'नीला गोला' },
        emoji: '🔵',
        isCorrect: true,
        feedback: {
          en: 'Correct! The pattern is Red, Blue, Red, Blue.',
          es: '¡Correcto! El patrón es Rojo, Azul, Rojo, Azul.',
          hi: 'सही! पैटर्न लाल, नीला, लाल, नीला है।',
        },
      },
      {
        text: { en: 'Red Circle', es: 'Círculo Rojo', hi: 'लाल गोला' },
        emoji: '🔴',
        isCorrect: false,
        feedback: {
          en: 'Not quite. Look at the colors again.',
          es: 'No exactamente. Mira los colores de nuevo.',
          hi: 'बिल्कुल नहीं। रंगों को फिर से देखें।',
        },
        wrongReason: {
          en: 'The pattern alternates colors. After a red circle comes a blue one.',
          es: 'El patrón alterna colores. Después de un círculo rojo viene uno azul.',
          hi: 'पैटर्न रंग बदलता है। लाल गोले के बाद नीला आता है।',
        },
      },
      {
        text: { en: 'Green Square', es: 'Cuadrado Verde', hi: 'हरा वर्ग' },
        emoji: '🟩',
        isCorrect: false,
        feedback: {
          en: 'The pattern only has circles.',
          es: 'El patrón solo tiene círculos.',
          hi: 'पैटर्न में केवल गोले हैं।',
        },
        wrongReason: {
          en: 'This shape and color are not part of the pattern sequence.',
          es: 'Esta forma y color no son parte de la secuencia del patrón.',
          hi: 'यह आकार और रंग पैटर्न अनुक्रम का हिस्सा नहीं हैं।',
        },
      },
      {
        text: { en: 'Yellow Star', es: 'Estrella Amarilla', hi: 'पीला तारा' },
        emoji: '⭐',
        isCorrect: false,
        feedback: {
          en: 'There are no stars in this pattern.',
          es: 'No hay estrellas en este patrón.',
          hi: 'इस पैटर्न में कोई तारे नहीं हैं।',
        },
        wrongReason: {
          en: 'Stars are not used in this specific pattern.',
          es: 'Las estrellas no se usan en este patrón específico.',
          hi: 'इस विशिष्ट पैटर्न में तारों का उपयोग नहीं किया जाता है।',
        },
      },
    ],
    skill: 'logic',
    difficulty: 'easy',
    ageGroup: '5-8',
  },
  {
    id: 'logic-easy-2',
    story: {
      en: 'We are getting dressed.',
      es: 'Nos estamos vistiendo.',
      hi: 'हम कपड़े पहन रहे हैं।',
    },
    question: {
      en: 'First we put on socks, then shoes. What is first?',
      es: 'Primero nos ponemos los calcetines, luego los zapatos. ¿Qué es primero?',
      hi: 'पहले हम मोज़े पहनते हैं, फिर जूते। पहले क्या है?',
    },
    options: [
      {
        text: { en: 'Socks', es: 'Calcetines', hi: 'मोज़े' },
        emoji: '🧦',
        isCorrect: true,
        feedback: {
          en: 'Yes! Socks go on before shoes.',
          es: '¡Sí! Los calcetines van antes que los zapatos.',
          hi: 'हाँ! मोज़े जूते से पहले पहने जाते हैं।',
        },
      },
      {
        text: { en: 'Shoes', es: 'Zapatos', hi: 'जूते' },
        emoji: '👟',
        isCorrect: false,
        feedback: {
          en: 'Try again. Can you put socks on over shoes?',
          es: 'Inténtalo de nuevo. ¿Puedes ponerte calcetines sobre los zapatos?',
          hi: 'फिर से कोशिश करें। क्या आप जूतों के ऊपर मोज़े पहन सकते हैं।',
        },
        wrongReason: {
          en: 'Shoes are hard and go on the outside. Socks are soft and go on your feet first.',
          es: 'Los zapatos son duros y van por fuera. Los calcetines son suaves y van primero en tus pies.',
          hi: 'जूते सख्त होते हैं और बाहर पहने जाते हैं। मोज़े नरम होते हैं और पहले पैरों में पहने जाते हैं।',
        },
      },
      {
        text: { en: 'Hat', es: 'Sombrero', hi: 'टोपी' },
        emoji: '🧢',
        isCorrect: false,
        feedback: {
          en: 'A hat goes on your head, not your feet!',
          es: '¡Un sombrero va en la cabeza, no en los pies!',
          hi: 'टोपी सिर पर पहनी जाती है, पैरों में नहीं!',
        },
        wrongReason: {
          en: 'We are talking about feet. Hats belong on heads.',
          es: 'Estamos hablando de pies. Los sombreros pertenecen a las cabezas.',
          hi: 'हम पैरों की बात कर रहे हैं। टोपियां सिर पर होती हैं।',
        },
      },
      {
        text: { en: 'Gloves', es: 'Guantes', hi: 'दस्ताने' },
        emoji: '🧤',
        isCorrect: false,
        feedback: {
          en: 'Gloves go on your hands.',
          es: 'Los guantes van en las manos.',
          hi: 'दस्ताने हाथों में पहने जाते हैं।',
        },
        wrongReason: {
          en: 'Gloves are for hands, not feet.',
          es: 'Los guantes son para las manos, no para los pies.',
          hi: 'दस्ताने हाथों के लिए हैं, पैरों के लिए नहीं।',
        },
      },
    ],
    skill: 'logic',
    difficulty: 'easy',
    ageGroup: '5-8',
  },
  {
    id: 'logic-easy-3',
    story: {
      en: 'Look at the shapes.',
      es: 'Mira las formas.',
      hi: 'आकृतियों को देखें।',
    },
    question: {
      en: 'Which one is different? 🔺 🔺 🟦 🔺',
      es: '¿Cuál es diferente? 🔺 🔺 🟦 🔺',
      hi: 'कौन सा अलग है? 🔺 🔺 🟦 🔺',
    },
    options: [
      {
        text: { en: 'Blue Square', es: 'Cuadrado Azul', hi: 'नीला वर्ग' },
        emoji: '🟦',
        isCorrect: true,
        feedback: {
          en: 'Correct! It is the only square and the only blue shape.',
          es: '¡Correcto! Es el único cuadrado y la única forma azul.',
          hi: 'सही! यह एकमात्र वर्ग है और एकमात्र नीली आकृति है।',
        },
      },
      {
        text: { en: 'Red Triangle', es: 'Triángulo Rojo', hi: 'लाल त्रिकोण' },
        emoji: '🔺',
        isCorrect: false,
        feedback: {
          en: 'There are three red triangles. They are all the same.',
          es: 'Hay tres triángulos rojos. Todos son iguales.',
          hi: 'तीन लाल त्रिकोण हैं। वे सभी समान हैं।',
        },
        wrongReason: {
          en: 'We are looking for the shape that does not belong.',
          es: 'Estamos buscando la forma que no pertenece.',
          hi: 'हम उस आकृति की तलाश कर रहे हैं जो संबंधित नहीं है।',
        },
      },
      {
        text: { en: 'Green Circle', es: 'Círculo Verde', hi: 'हरा गोला' },
        emoji: '🟢',
        isCorrect: false,
        feedback: {
          en: 'There is no green circle in the picture.',
          es: 'No hay círculo verde en la imagen.',
          hi: 'चित्र में कोई हरा गोला नहीं है।',
        },
        wrongReason: {
          en: 'You must choose from the shapes shown in the question.',
          es: 'Debes elegir entre las formas que se muestran en la pregunta.',
          hi: 'आपको प्रश्न में दिखाई गई आकृतियों में से चुनना होगा।',
        },
      },
      {
        text: { en: 'Yellow Star', es: 'Estrella Amarilla', hi: 'पीला तारा' },
        emoji: '⭐',
        isCorrect: false,
        feedback: {
          en: 'There is no star in the picture.',
          es: 'No hay estrella en la imagen.',
          hi: 'चित्र में कोई तारा नहीं है।',
        },
        wrongReason: {
          en: 'Look closely at the shapes provided.',
          es: 'Mira de cerca las formas proporcionadas.',
          hi: 'प्रदान की गई आकृतियों को ध्यान से देखें।',
        },
      },
    ],
    skill: 'logic',
    difficulty: 'easy',
    ageGroup: '5-8',
  },
  {
    id: 'logic-easy-4',
    story: {
      en: 'Counting apples.',
      es: 'Contando manzanas.',
      hi: 'सेब गिनना।',
    },
    question: {
      en: 'If you have 2 apples and get 1 more, how many do you have?',
      es: 'Si tienes 2 manzanas y obtienes 1 más, ¿cuántas tienes?',
      hi: 'यदि आपके पास 2 सेब हैं और 1 और मिलता है, तो आपके पास कितने हैं?',
    },
    options: [
      {
        text: { en: '3 Apples', es: '3 Manzanas', hi: '3 सेब' },
        emoji: '🍎',
        isCorrect: true,
        feedback: {
          en: 'Yes! 2 plus 1 equals 3.',
          es: '¡Sí! 2 más 1 es igual a 3.',
          hi: 'हाँ! 2 जमा 1 बराबर 3 होता है।',
        },
      },
      {
        text: { en: '2 Apples', es: '2 Manzanas', hi: '2 सेब' },
        emoji: '🍏',
        isCorrect: false,
        feedback: {
          en: 'You started with 2, but you got one more.',
          es: 'Empezaste con 2, pero obtuviste una más.',
          hi: 'आपने 2 से शुरुआत की, लेकिन आपको एक और मिला।',
        },
        wrongReason: {
          en: 'When we add, the number gets bigger.',
          es: 'Cuando sumamos, el número se hace más grande.',
          hi: 'जब हम जोड़ते हैं, तो संख्या बड़ी हो जाती है।',
        },
      },
      {
        text: { en: '4 Apples', es: '4 Manzanas', hi: '4 सेब' },
        emoji: '🍎',
        isCorrect: false,
        feedback: {
          en: 'That is too many.',
          es: 'Eso son demasiadas.',
          hi: 'वह बहुत ज्यादा है।',
        },
        wrongReason: {
          en: 'Count carefully: One, two... and one more makes three.',
          es: 'Cuenta con cuidado: Uno, dos... y uno más hacen tres.',
          hi: 'ध्यान से गिनें: एक, दो... और एक और तीन बनते हैं।',
        },
      },
      {
        text: { en: '1 Apple', es: '1 Manzana', hi: '1 सेब' },
        emoji: '🍏',
        isCorrect: false,
        feedback: {
          en: 'Did you eat some?',
          es: '¿Te comiste algunas?',
          hi: 'क्या आपने कुछ खाया?',
        },
        wrongReason: {
          en: 'We are adding, not taking away.',
          es: 'Estamos sumando, no restando.',
          hi: 'हम जोड़ रहे हैं, घटा नहीं रहे हैं।',
        },
      },
    ],
    skill: 'logic',
    difficulty: 'easy',
    ageGroup: '5-8',
  },
  {
    id: 'logic-easy-5',
    story: {
      en: 'Sorting fruit.',
      es: 'Clasificando fruta.',
      hi: 'फल छांटना।',
    },
    question: {
      en: 'Which one is NOT a fruit? 🍎 🍌 🥕 🍇',
      es: '¿Cuál NO es una fruta? 🍎 🍌 🥕 🍇',
      hi: 'कौन सा फल नहीं है? 🍎 🍌 🥕 🍇',
    },
    options: [
      {
        text: { en: 'Carrot', es: 'Zanahoria', hi: 'गाजर' },
        emoji: '🥕',
        isCorrect: true,
        feedback: {
          en: 'Correct! A carrot is a vegetable.',
          es: '¡Correcto! Una zanahoria es una verdura.',
          hi: 'सही! गाजर एक सब्जी है।',
        },
      },
      {
        text: { en: 'Apple', es: 'Manzana', hi: 'सेब' },
        emoji: '🍎',
        isCorrect: false,
        feedback: {
          en: 'An apple is a fruit.',
          es: 'Una manzana es una fruta.',
          hi: 'सेब एक फल है।',
        },
        wrongReason: {
          en: 'Apples grow on trees and have seeds. They are fruit.',
          es: 'Las manzanas crecen en los árboles y tienen semillas. Son frutas.',
          hi: 'सेब पेड़ों पर उगते हैं और उनमें बीज होते हैं। वे फल हैं।',
        },
      },
      {
        text: { en: 'Banana', es: 'Plátano', hi: 'केला' },
        emoji: '🍌',
        isCorrect: false,
        feedback: {
          en: 'A banana is a fruit.',
          es: 'Un plátano es una fruta.',
          hi: 'केला एक फल है।',
        },
        wrongReason: {
          en: 'Bananas are sweet and grow on plants. They are fruit.',
          es: 'Los plátanos son dulces y crecen en plantas. Son frutas.',
          hi: 'केले मीठे होते हैं और पौधों पर उगते हैं। वे फल हैं।',
        },
      },
      {
        text: { en: 'Grapes', es: 'Uvas', hi: 'अंगूर' },
        emoji: '🍇',
        isCorrect: false,
        feedback: {
          en: 'Grapes are fruit.',
          es: 'Las uvas son frutas.',
          hi: 'अंगूर फल हैं।',
        },
        wrongReason: {
          en: 'Grapes are sweet berries. They are fruit.',
          es: 'Las uvas son bayas dulces. Son frutas.',
          hi: 'अंगूर मीठे जामुन हैं। वे फल हैं।',
        },
      },
    ],
    skill: 'logic',
    difficulty: 'easy',
    ageGroup: '5-8',
  },
  {
    id: 'logic-easy-6',
    story: {
      en: 'Big and small.',
      es: 'Grande y pequeño.',
      hi: 'बड़ा और छोटा।',
    },
    question: {
      en: 'Which animal is the biggest?',
      es: '¿Qué animal es el más grande?',
      hi: 'कौन सा जानवर सबसे बड़ा है?',
    },
    options: [
      {
        text: { en: 'Elephant', es: 'Elefante', hi: 'हाथी' },
        emoji: '🐘',
        isCorrect: true,
        feedback: {
          en: 'Yes! Elephants are huge!',
          es: '¡Sí! ¡Los elefantes son enormes!',
          hi: 'हाँ! हाथी विशाल होते हैं!',
        },
      },
      {
        text: { en: 'Mouse', es: 'Ratón', hi: 'चूहा' },
        emoji: '🐁',
        isCorrect: false,
        feedback: {
          en: 'A mouse is very small.',
          es: 'Un ratón es muy pequeño.',
          hi: 'चूहा बहुत छोटा होता है।',
        },
        wrongReason: {
          en: 'Mice are tiny creatures compared to elephants.',
          es: 'Los ratones son criaturas diminutas en comparación con los elefantes.',
          hi: 'हाथियों की तुलना में चूहे छोटे जीव हैं।',
        },
      },
      {
        text: { en: 'Cat', es: 'Gato', hi: 'बिल्ली' },
        emoji: '🐈',
        isCorrect: false,
        feedback: {
          en: 'A cat is bigger than a mouse, but smaller than an elephant.',
          es: 'Un gato es más grande que un ratón, pero más pequeño que un elefante.',
          hi: 'बिल्ली चूहे से बड़ी होती है, लेकिन हाथी से छोटी होती है।',
        },
        wrongReason: {
          en: 'Cats are pets. Elephants are giant wild animals.',
          es: 'Los gatos son mascotas. Los elefantes son animales salvajes gigantes.',
          hi: 'बिल्लियाँ पालतू जानवर हैं। हाथी विशाल जंगली जानवर हैं।',
        },
      },
      {
        text: { en: 'Dog', es: 'Perro', hi: 'कुत्ता' },
        emoji: '🐕',
        isCorrect: false,
        feedback: {
          en: 'Dogs are smaller than elephants.',
          es: 'Los perros son más pequeños que los elefantes.',
          hi: 'कुत्ते हाथियों से छोटे होते हैं।',
        },
        wrongReason: {
          en: 'Even a big dog is much smaller than an elephant.',
          es: 'Incluso un perro grande es mucho más pequeño que un elefante.',
          hi: 'एक बड़ा कुत्ता भी हाथी से बहुत छोटा होता है।',
        },
      },
    ],
    skill: 'logic',
    difficulty: 'easy',
    ageGroup: '5-8',
  },
  {
    id: 'logic-easy-7',
    story: {
      en: 'Day and night.',
      es: 'Día y noche.',
      hi: 'दिन और रात।',
    },
    question: {
      en: 'What do we see in the sky during the day?',
      es: '¿Qué vemos en el cielo durante el día?',
      hi: 'दिन के समय हम आकाश में क्या देखते हैं?',
    },
    options: [
      {
        text: { en: 'Sun', es: 'Sol', hi: 'सूरज' },
        emoji: '☀️',
        isCorrect: true,
        feedback: {
          en: 'Correct! The sun shines during the day.',
          es: '¡Correcto! El sol brilla durante el día.',
          hi: 'सही! सूरज दिन में चमकता है।',
        },
      },
      {
        text: { en: 'Moon', es: 'Luna', hi: 'चांद' },
        emoji: '🌙',
        isCorrect: false,
        feedback: {
          en: 'The moon is usually seen at night.',
          es: 'La luna se ve generalmente por la noche.',
          hi: 'चांद आमतौर पर रात में देखा जाता है।',
        },
        wrongReason: {
          en: 'While sometimes visible, the moon is the main light of the night.',
          es: 'Aunque a veces es visible, la luna es la luz principal de la noche.',
          hi: 'हालांकि कभी-कभी दिखाई देता है, चांद रात की मुख्य रोशनी है।',
        },
      },
      {
        text: { en: 'Stars', es: 'Estrellas', hi: 'तारे' },
        emoji: '✨',
        isCorrect: false,
        feedback: {
          en: 'Stars come out at night.',
          es: 'Las estrellas salen por la noche.',
          hi: 'तारे रात में निकलते हैं।',
        },
        wrongReason: {
          en: 'It is too bright to see stars during the day.',
          es: 'Es demasiado brillante para ver las estrellas durante el día.',
          hi: 'दिन के दौरान तारों को देखने के लिए बहुत अधिक रोशनी होती है।',
        },
      },
      {
        text: { en: 'Bat', es: 'Murciélago', hi: 'चमगादड़' },
        emoji: '🦇',
        isCorrect: false,
        feedback: {
          en: 'Bats sleep during the day.',
          es: 'Los murciélagos duermen durante el día.',
          hi: 'चमगादड़ दिन में सोते हैं।',
        },
        wrongReason: {
          en: 'Bats are nocturnal, meaning they are awake at night.',
          es: 'Los murciélagos son nocturnos, lo que significa que están despiertos por la noche.',
          hi: 'चमगादड़ निशाचर होते हैं, जिसका अर्थ है कि वे रात में जागते हैं।',
        },
      },
    ],
    skill: 'logic',
    difficulty: 'easy',
    ageGroup: '5-8',
  },
  {
    id: 'logic-easy-8',
    story: {
      en: 'Hot and cold.',
      es: 'Caliente y frío.',
      hi: 'गर्म और ठंडा।',
    },
    question: {
      en: 'Which one is cold?',
      es: '¿Cuál es frío?',
      hi: 'कौन सा ठंडा है?',
    },
    options: [
      {
        text: { en: 'Ice Cream', es: 'Helado', hi: 'आइसक्रीम' },
        emoji: '🍦',
        isCorrect: true,
        feedback: {
          en: 'Brrr! Ice cream is frozen and cold.',
          es: '¡Brrr! El helado está congelado y frío.',
          hi: 'ब्रर्र! आइसक्रीम जमी हुई और ठंडी है।',
        },
      },
      {
        text: { en: 'Fire', es: 'Fuego', hi: 'आग' },
        emoji: '🔥',
        isCorrect: false,
        feedback: {
          en: 'Fire is very hot!',
          es: '¡El fuego es muy caliente!',
          hi: 'आग बहुत गर्म है!',
        },
        wrongReason: {
          en: 'Fire burns because it is hot. Be careful!',
          es: 'El fuego quema porque está caliente. ¡Ten cuidado!',
          hi: 'आग जलती है क्योंकि यह गर्म है। सावधान रहें!',
        },
      },
      {
        text: { en: 'Sun', es: 'Sol', hi: 'सूरज' },
        emoji: '☀️',
        isCorrect: false,
        feedback: {
          en: 'The sun warms the earth.',
          es: 'El sol calienta la tierra.',
          hi: 'सूरज पृथ्वी को गर्म करता है।',
        },
        wrongReason: {
          en: 'The sun is a giant ball of hot gas.',
          es: 'El sol es una bola gigante de gas caliente.',
          hi: 'सूरज गर्म गैस का एक विशाल गोला है।',
        },
      },
      {
        text: { en: 'Soup', es: 'Sopa', hi: 'सूप' },
        emoji: '🍲',
        isCorrect: false,
        feedback: {
          en: 'Soup is usually served hot.',
          es: 'La sopa generalmente se sirve caliente.',
          hi: 'सूप आमतौर पर गर्म परोसा जाता है।',
        },
        wrongReason: {
          en: 'We cook soup on a stove to make it hot.',
          es: 'Cocinamos sopa en una estufa para calentarla.',
          hi: 'हम इसे गर्म करने के लिए स्टोव पर सूप पकाते हैं।',
        },
      },
    ],
    skill: 'logic',
    difficulty: 'easy',
    ageGroup: '5-8',
  },
  {
    id: 'logic-easy-9',
    story: {
      en: 'Colors mixing.',
      es: 'Mezcla de colores.',
      hi: 'रंगों का मिश्रण।',
    },
    question: {
      en: 'Red + Yellow = ?',
      es: 'Rojo + Amarillo = ?',
      hi: 'लाल + पीला = ?',
    },
    options: [
      {
        text: { en: 'Orange', es: 'Naranja', hi: 'नारंगी' },
        emoji: '🟠',
        isCorrect: true,
        feedback: {
          en: 'Yes! Red and yellow make orange.',
          es: '¡Sí! Rojo y amarillo hacen naranja.',
          hi: 'हाँ! लाल और पीला नारंगी बनाते हैं।',
        },
      },
      {
        text: { en: 'Green', es: 'Verde', hi: 'हरा' },
        emoji: '🟢',
        isCorrect: false,
        feedback: {
          en: 'Blue and yellow make green.',
          es: 'Azul y amarillo hacen verde.',
          hi: 'नीला और पीला हरा बनाते हैं।',
        },
        wrongReason: {
          en: 'You need blue to make green.',
          es: 'Necesitas azul para hacer verde.',
          hi: 'हरा बनाने के लिए आपको नीले रंग की आवश्यकता है।',
        },
      },
      {
        text: { en: 'Purple', es: 'Púrpura', hi: 'बैंगनी' },
        emoji: '🟣',
        isCorrect: false,
        feedback: {
          en: 'Red and blue make purple.',
          es: 'Rojo y azul hacen púrpura.',
          hi: 'लाल और नीला बैंगनी बनाते हैं।',
        },
        wrongReason: {
          en: 'You need blue to make purple.',
          es: 'Necesitas azul para hacer púrpura.',
          hi: 'बैंगनी बनाने के लिए आपको नीले रंग की आवश्यकता है।',
        },
      },
      {
        text: { en: 'Blue', es: 'Azul', hi: 'नीला' },
        emoji: '🔵',
        isCorrect: false,
        feedback: {
          en: 'Blue is a primary color.',
          es: 'El azul es un color primario.',
          hi: 'नीला एक प्राथमिक रंग है।',
        },
        wrongReason: {
          en: 'You cannot make blue by mixing red and yellow.',
          es: 'No puedes hacer azul mezclando rojo y amarillo.',
          hi: 'आप लाल और पीले रंग को मिलाकर नीला नहीं बना सकते।',
        },
      },
    ],
    skill: 'logic',
    difficulty: 'easy',
    ageGroup: '5-8',
  },
  {
    id: 'logic-easy-10',
    story: {
      en: 'Animal sounds.',
      es: 'Sonidos de animales.',
      hi: 'जानवरों की आवाज़ें।',
    },
    question: {
      en: 'Which animal says "Meow"?',
      es: '¿Qué animal dice "Miau"?',
      hi: 'कौन सा जानवर "म्याऊ" कहता है?',
    },
    options: [
      {
        text: { en: 'Cat', es: 'Gato', hi: 'बिल्ली' },
        emoji: '🐈',
        isCorrect: true,
        feedback: {
          en: 'Correct! Cats say meow.',
          es: '¡Correcto! Los gatos dicen miau.',
          hi: 'सही! बिल्लियाँ म्याऊ कहती हैं।',
        },
      },
      {
        text: { en: 'Dog', es: 'Perro', hi: 'कुत्ता' },
        emoji: '🐕',
        isCorrect: false,
        feedback: {
          en: 'Dogs say "Woof".',
          es: 'Los perros dicen "Guau".',
          hi: 'कुत्ते "वूफ़" कहते हैं।',
        },
        wrongReason: {
          en: 'Dogs bark. They do not meow.',
          es: 'Los perros ladran. No maúllan.',
          hi: 'कुत्ते भौंकते हैं। वे म्याऊ नहीं करते।',
        },
      },
      {
        text: { en: 'Cow', es: 'Vaca', hi: 'गाय' },
        emoji: '🐄',
        isCorrect: false,
        feedback: {
          en: 'Cows say "Moo".',
          es: 'Las vacas dicen "Muu".',
          hi: 'गायें "मू" कहती हैं।',
        },
        wrongReason: {
          en: 'Cows are big farm animals that moo.',
          es: 'Las vacas son grandes animales de granja que mugen.',
          hi: 'गायें बड़े खेत के जानवर हैं जो रंभाते हैं।',
        },
      },
      {
        text: { en: 'Duck', es: 'Pato', hi: 'बत्तख' },
        emoji: '🦆',
        isCorrect: false,
        feedback: {
          en: 'Ducks say "Quack".',
          es: 'Los patos dicen "Cuac".',
          hi: 'बत्तख "क्वाक" कहते हैं।',
        },
        wrongReason: {
          en: 'Ducks swim in water and quack.',
          es: 'Los patos nadan en el agua y graznan.',
          hi: 'बत्तख पानी में तैरते हैं और क्वाक करते हैं।',
        },
      },
    ],
    skill: 'logic',
    difficulty: 'easy',
    ageGroup: '5-8',
  },
  // ==================== MEDIUM (9-12 Years) ====================
  {
    id: 'logic-medium-1',
    story: {
      en: 'If all Bloops are Razzies and all Razzies are Zazzies...',
      es: 'Si todos los Bloops son Razzies y todos los Razzies son Zazzies...',
      hi: 'यदि सभी ब्लूप्स रैज़ीज़ हैं और सभी रैज़ीज़ ज़ैज़ीज़ हैं...',
    },
    question: {
      en: 'Are all Bloops Zazzies?',
      es: '¿Son todos los Bloops Zazzies?',
      hi: 'क्या सभी ब्लूप्स ज़ैज़ीज़ हैं?',
    },
    options: [
      {
        text: { en: 'Yes', es: 'Sí', hi: 'हाँ' },
        emoji: '✅',
        isCorrect: true,
        feedback: {
          en: 'Correct! This is a transitive property.',
          es: '¡Correcto! Esta es una propiedad transitiva.',
          hi: 'सही! यह एक सकर्मक गुण है।',
        },
      },
      {
        text: { en: 'No', es: 'No', hi: 'नहीं' },
        emoji: '❌',
        isCorrect: false,
        feedback: {
          en: 'Think about it like nesting dolls.',
          es: 'Piénsalo como muñecas rusas.',
          hi: 'इसे नेस्टिंग डॉल्स की तरह सोचें।',
        },
        wrongReason: {
          en: 'If A is inside B, and B is inside C, then A must be inside C.',
          es: 'Si A está dentro de B, y B está dentro de C, entonces A debe estar dentro de C.',
          hi: 'यदि A, B के अंदर है, और B, C के अंदर है, तो A को C के अंदर होना चाहिए।',
        },
      },
      {
        text: { en: 'Maybe', es: 'Tal vez', hi: 'शायद' },
        emoji: '🤷',
        isCorrect: false,
        feedback: {
          en: 'In logic, if the premises are true, the conclusion is certain.',
          es: 'En lógica, si las premisas son verdaderas, la conclusión es cierta.',
          hi: 'तर्क में, यदि परिसर सत्य हैं, तो निष्कर्ष निश्चित है।',
        },
        wrongReason: {
          en: 'There is no uncertainty here. The relationship is absolute.',
          es: 'No hay incertidumbre aquí. La relación es absoluta.',
          hi: 'यहाँ कोई अनिश्चितता नहीं है। संबंध पूर्ण है।',
        },
      },
      {
        text: { en: 'Only on Tuesdays', es: 'Solo los martes', hi: 'केवल मंगलवार को' },
        emoji: '📅',
        isCorrect: false,
        feedback: {
          en: 'Logic rules don\'t change with the days of the week!',
          es: '¡Las reglas lógicas no cambian con los días de la semana!',
          hi: 'तर्क के नियम सप्ताह के दिनों के साथ नहीं बदलते!',
        },
        wrongReason: {
          en: 'This is a silly answer. Logical properties are constant.',
          es: 'Esta es una respuesta tonta. Las propiedades lógicas son constantes.',
          hi: 'यह एक मूर्खतापूर्ण उत्तर है। तार्किक गुण स्थिर होते हैं।',
        },
      },
    ],
    skill: 'logic',
    difficulty: 'medium',
    ageGroup: '9-12',
  },
  // ==================== HARD (College/Adult) ====================
  {
    id: 'logic-hard-1',
    story: {
      en: 'Five people are in a race. A finished before B but behind C. D finished before E but behind B.',
      es: 'Cinco personas están en una carrera. A terminó antes que B pero detrás de C. D terminó antes que E pero detrás de B.',
      hi: 'पाँच लोग दौड़ में हैं। A ने B से पहले लेकिन C के पीछे दौड़ पूरी की। D ने E से पहले लेकिन B के पीछे दौड़ पूरी की।',
    },
    question: {
      en: 'What is the finishing order?',
      es: '¿Cuál es el orden de llegada?',
      hi: 'समाप्त करने का क्रम क्या है?',
    },
    options: [
      {
        text: { en: 'C, A, B, D, E', es: 'C, A, B, D, E', hi: 'C, A, B, D, E' },
        emoji: '🏁',
        isCorrect: true,
        feedback: {
          en: 'Correct! You pieced together all the clues.',
          es: '¡Correcto! Uniste todas las pistas.',
          hi: 'सही! आपने सभी सुरागों को एक साथ जोड़ा।',
        },
      },
      {
        text: { en: 'A, B, C, D, E', es: 'A, B, C, D, E', hi: 'A, B, C, D, E' },
        emoji: '❌',
        isCorrect: false,
        feedback: {
          en: 'Check the clue about C finishing before A.',
          es: 'Revisa la pista sobre C terminando antes que A.',
          hi: 'C के A से पहले समाप्त करने के सुराग की जाँच करें।',
        },
        wrongReason: {
          en: 'The story says A finished behind C, so C must be first.',
          es: 'La historia dice que A terminó detrás de C, por lo que C debe ser primero.',
          hi: 'कहानी कहती है कि A, C के पीछे समाप्त हुआ, इसलिए C पहले होना चाहिए।',
        },
      },
      {
        text: { en: 'C, B, A, E, D', es: 'C, B, A, E, D', hi: 'C, B, A, E, D' },
        emoji: '❌',
        isCorrect: false,
        feedback: {
          en: 'Check the clue about A finishing before B.',
          es: 'Revisa la pista sobre A terminando antes que B.',
          hi: 'A के B से पहले समाप्त करने के सुराग की जाँच करें।',
        },
        wrongReason: {
          en: 'A finished before B, so A must come before B in the list.',
          es: 'A terminó antes que B, por lo que A debe ir antes que B en la lista.',
          hi: 'A ने B से पहले समाप्त किया, इसलिए सूची में A, B से पहले आना चाहिए।',
        },
      },
      {
        text: { en: 'E, D, B, A, C', es: 'E, D, B, A, C', hi: 'E, D, B, A, C' },
        emoji: '❌',
        isCorrect: false,
        feedback: {
          en: 'This is the reverse order!',
          es: '¡Este es el orden inverso!',
          hi: 'यह उल्टा क्रम है!',
        },
        wrongReason: {
          en: 'You have the order backwards. C was the fastest, not the slowest.',
          es: 'Tienes el orden al revés. C fue el más rápido, no el más lento.',
          hi: 'आपके पास क्रम उल्टा है। C सबसे तेज़ था, सबसे धीमा नहीं।',
        },
      },
    ],
    skill: 'logic',
    difficulty: 'hard',
    ageGroup: 'college',
  },
  {
    id: 'logic-hard-2',
    story: {
      en: 'The liar and the truth-teller.',
      es: 'El mentiroso y el que dice la verdad.',
      hi: 'झूठा और सच बोलने वाला।',
    },
    question: {
      en: 'You meet two doors. One leads to freedom, one to doom. Two guards are there. One always lies, one always tells the truth. You can ask one question. What do you ask?',
      es: 'Te encuentras con dos puertas. Una lleva a la libertad, la otra a la perdición. Hay dos guardias. Uno siempre miente, uno siempre dice la verdad. Puedes hacer una pregunta. ¿Qué preguntas?',
      hi: 'आप दो दरवाजों से मिलते हैं। एक स्वतंत्रता की ओर जाता है, एक कयामत की ओर। दो गार्ड वहां हैं। एक हमेशा झूठ बोलता है, एक हमेशा सच बोलता है। आप एक प्रश्न पूछ सकते हैं। आप क्या पूछते हैं?',
    },
    options: [
      {
        text: { en: '"Which door leads to freedom?"', es: '"¿Qué puerta lleva a la libertad?"', hi: '"कौन सा दरवाजा स्वतंत्रता की ओर जाता है?"' },
        emoji: '🚪',
        isCorrect: false,
        feedback: {
          en: 'If you ask the liar, they will point to doom. You won\'t know who is who.',
          es: 'Si le preguntas al mentiroso, señalará a la perdición. No sabrás quién es quién.',
          hi: 'यदि आप झूठे से पूछते हैं, तो वे कयामत की ओर इशारा करेंगे। आपको नहीं पता होगा कि कौन कौन है।',
        },
        wrongReason: {
          en: 'You need a question that forces both to give the same answer.',
          es: 'Necesitas una pregunta que obligue a ambos a dar la misma respuesta.',
          hi: 'आपको एक ऐसे प्रश्न की आवश्यकता है जो दोनों को एक ही उत्तर देने के लिए मजबूर करे।',
        },
      },
      {
        text: { en: '"What would the other guard say is the freedom door?"', es: '"¿Qué diría el otro guardia que es la puerta de la libertad?"', hi: '"दूसरा गार्ड क्या कहेगा कि स्वतंत्रता का दरवाजा कौन सा है?"' },
        emoji: '🧠',
        isCorrect: true,
        feedback: {
          en: 'Correct! Both will point to the DOOM door. So you choose the other one.',
          es: '¡Correcto! Ambos señalarán la puerta de la PERDICIÓN. Así que eliges la otra.',
          hi: 'सही! दोनों कयामत के दरवाजे की ओर इशारा करेंगे। तो आप दूसरा चुनें।',
        },
      },
      {
        text: { en: '"Are you the liar?"', es: '"¿Eres el mentiroso?"', hi: '"क्या आप झूठे हैं?"' },
        emoji: '🤥',
        isCorrect: false,
        feedback: {
          en: 'The liar will say "No". The truth-teller will say "No". Useless.',
          es: 'El mentiroso dirá "No". El que dice la verdad dirá "No". Inútil.',
          hi: 'झूठा कहेगा "नहीं"। सच बोलने वाला कहेगा "नहीं"। बेकार।',
        },
        wrongReason: {
          en: 'This tells you nothing about the doors.',
          es: 'Esto no te dice nada sobre las puertas.',
          hi: 'यह आपको दरवाजों के बारे में कुछ नहीं बताता है।',
        },
      },
      {
        text: { en: '"Is the sky blue?"', es: '"¿Es el cielo azul?"', hi: '"क्या आसमान नीला है?"' },
        emoji: '☁️',
        isCorrect: false,
        feedback: {
          en: 'This identifies the guard but doesn\'t help with the doors.',
          es: 'Esto identifica al guardia pero no ayuda con las puertas.',
          hi: 'यह गार्ड की पहचान करता है लेकिन दरवाजों के साथ मदद नहीं करता है।',
        },
        wrongReason: {
          en: 'You only get one question. You wasted it.',
          es: 'Solo tienes una pregunta. La desperdiciaste.',
          hi: 'आपको केवल एक प्रश्न मिलता है। आपने इसे बर्बाद कर दिया।',
        },
      },
    ],
    skill: 'logic',
    difficulty: 'hard',
    ageGroup: 'college',
  },
  {
    id: 'logic-hard-3',
    story: {
      en: 'Sequence puzzle.',
      es: 'Rompecabezas de secuencia.',
      hi: 'अनुक्रम पहेली।',
    },
    question: {
      en: 'What is the next number? 1, 1, 2, 3, 5, 8, ...',
      es: '¿Cuál es el siguiente número? 1, 1, 2, 3, 5, 8, ...',
      hi: 'अगली संख्या क्या है? 1, 1, 2, 3, 5, 8, ...',
    },
    options: [
      {
        text: { en: '13', es: '13', hi: '13' },
        emoji: '🔢',
        isCorrect: true,
        feedback: {
          en: 'Correct! This is the Fibonacci sequence (5 + 8 = 13).',
          es: '¡Correcto! Esta es la secuencia de Fibonacci (5 + 8 = 13).',
          hi: 'सही! यह फाइबोनैचि अनुक्रम है (5 + 8 = 13)।',
        },
      },
      {
        text: { en: '11', es: '11', hi: '11' },
        emoji: '🔢',
        isCorrect: false,
        feedback: {
          en: 'Close, but check the addition.',
          es: 'Cerca, pero revisa la suma.',
          hi: 'करीब, लेकिन जोड़ की जाँच करें।',
        },
        wrongReason: {
          en: 'You add the last two numbers to get the next one.',
          es: 'Sumas los dos últimos números para obtener el siguiente.',
          hi: 'अगला प्राप्त करने के लिए आप अंतिम दो संख्याओं को जोड़ते हैं।',
        },
      },
      {
        text: { en: '10', es: '10', hi: '10' },
        emoji: '🔟',
        isCorrect: false,
        feedback: {
          en: 'Too low.',
          es: 'Demasiado bajo.',
          hi: 'बहुत कम।',
        },
        wrongReason: {
          en: '5 + 8 is not 10.',
          es: '5 + 8 no es 10.',
          hi: '5 + 8, 10 नहीं है।',
        },
      },
      {
        text: { en: '15', es: '15', hi: '15' },
        emoji: '🔢',
        isCorrect: false,
        feedback: {
          en: 'Too high.',
          es: 'Demasiado alto.',
          hi: 'बहुत ज्यादा।',
        },
        wrongReason: {
          en: 'Just add the previous two numbers.',
          es: 'Solo suma los dos números anteriores.',
          hi: 'बस पिछली दो संख्याओं को जोड़ें।',
        },
      },
    ],
    skill: 'logic',
    difficulty: 'hard',
    ageGroup: 'college',
  },
  {
    id: 'logic-hard-4',
    story: {
      en: 'Probability.',
      es: 'Probabilidad.',
      hi: 'संभावना।',
    },
    question: {
      en: 'If you flip a coin 3 times, what is the probability of getting 3 heads?',
      es: 'Si lanzas una moneda 3 veces, ¿cuál es la probabilidad de obtener 3 caras?',
      hi: 'यदि आप एक सिक्का 3 बार उछालते हैं, तो 3 हेड आने की संभावना क्या है?',
    },
    options: [
      {
        text: { en: '1/8', es: '1/8', hi: '1/8' },
        emoji: '🪙',
        isCorrect: true,
        feedback: {
          en: 'Correct! (1/2) * (1/2) * (1/2) = 1/8.',
          es: '¡Correcto! (1/2) * (1/2) * (1/2) = 1/8.',
          hi: 'सही! (1/2) * (1/2) * (1/2) = 1/8.',
        },
      },
      {
        text: { en: '1/6', es: '1/6', hi: '1/6' },
        emoji: '🎲',
        isCorrect: false,
        feedback: {
          en: 'Incorrect math.',
          es: 'Matemáticas incorrectas.',
          hi: 'गलत गणित।',
        },
        wrongReason: {
          en: 'You multiply probabilities, not add them.',
          es: 'Multiplicas probabilidades, no las sumas.',
          hi: 'आप संभावनाओं को गुणा करते हैं, उन्हें जोड़ते नहीं हैं।',
        },
      },
      {
        text: { en: '1/4', es: '1/4', hi: '1/4' },
        emoji: '🍀',
        isCorrect: false,
        feedback: {
          en: 'That would be for 2 flips.',
          es: 'Eso sería para 2 lanzamientos.',
          hi: 'वह 2 फ्लिप के लिए होगा।',
        },
        wrongReason: {
          en: 'For 3 flips, the odds are lower.',
          es: 'Para 3 lanzamientos, las probabilidades son menores.',
          hi: '3 फ्लिप के लिए, संभावनाएं कम हैं।',
        },
      },
      {
        text: { en: '50%', es: '50%', hi: '50%' },
        emoji: '🤷',
        isCorrect: false,
        feedback: {
          en: 'That is for one flip.',
          es: 'Eso es para un lanzamiento.',
          hi: 'वह एक फ्लिप के लिए है।',
        },
        wrongReason: {
          en: 'Getting 3 heads in a row is rare.',
          es: 'Obtener 3 caras seguidas es raro.',
          hi: 'लगातार 3 हेड प्राप्त करना दुर्लभ है।',
        },
      },
    ],
    skill: 'logic',
    difficulty: 'hard',
    ageGroup: 'college',
  },
  {
    id: 'logic-hard-5',
    story: {
      en: 'Syllogism.',
      es: 'Silogismo.',
      hi: 'न्यायवाक्य।',
    },
    question: {
      en: 'All men are mortal. Socrates is a man. Therefore...',
      es: 'Todos los hombres son mortales. Sócrates es un hombre. Por lo tanto...',
      hi: 'सभी मनुष्य नश्वर हैं। सुकरात एक मनुष्य है। इसलिए...',
    },
    options: [
      {
        text: { en: 'Socrates is mortal', es: 'Sócrates es mortal', hi: 'सुकरात नश्वर है' },
        emoji: '💀',
        isCorrect: true,
        feedback: {
          en: 'Correct! This is a classic deductive argument.',
          es: '¡Correcto! Este es un argumento deductivo clásico.',
          hi: 'सही! यह एक क्लासिक निगमनात्मक तर्क है।',
        },
      },
      {
        text: { en: 'Socrates is a god', es: 'Sócrates es un dios', hi: 'सुकरात एक देवता है' },
        emoji: '⚡',
        isCorrect: false,
        feedback: {
          en: 'The premises do not support this.',
          es: 'Las premisas no apoyan esto.',
          hi: 'परिसर इसका समर्थन नहीं करते हैं।',
        },
        wrongReason: {
          en: 'We only know he is a man.',
          es: 'Solo sabemos que es un hombre.',
          hi: 'हम केवल यह जानते हैं कि वह एक आदमी है।',
        },
      },
      {
        text: { en: 'All mortals are Socrates', es: 'Todos los mortales son Sócrates', hi: 'सभी नश्वर सुकरात हैं' },
        emoji: '👥',
        isCorrect: false,
        feedback: {
          en: 'That is a logical fallacy.',
          es: 'Esa es una falacia lógica.',
          hi: 'यह एक तार्किक भ्रांति है।',
        },
        wrongReason: {
          en: 'Just because he is mortal doesn\'t mean everyone is him.',
          es: 'Solo porque sea mortal no significa que todos sean él.',
          hi: 'सिर्फ इसलिए कि वह नश्वर है इसका मतलब यह नहीं है कि हर कोई वह है।',
        },
      },
      {
        text: { en: 'Socrates is alive', es: 'Sócrates está vivo', hi: 'सुकरात जीवित है' },
        emoji: '🌱',
        isCorrect: false,
        feedback: {
          en: 'Mortal means he will die, not that he is currently alive.',
          es: 'Mortal significa que morirá, no que esté vivo actualmente.',
          hi: 'नश्वर का मतलब है कि वह मर जाएगा, यह नहीं कि वह वर्तमान में जीवित है।',
        },
        wrongReason: {
          en: 'Logic deals with the structure of the argument, not his current state.',
          es: 'La lógica trata con la estructura del argumento, no con su estado actual.',
          hi: 'तर्क तर्क की संरचना से संबंधित है, उसकी वर्तमान स्थिति से नहीं।',
        },
      },
    ],
    skill: 'logic',
    difficulty: 'hard',
    ageGroup: 'college',
  },
  {
    id: 'logic-hard-6',
    story: {
      en: 'Speed and time.',
      es: 'Velocidad y tiempo.',
      hi: 'गति और समय।',
    },
    question: {
      en: 'If you drive at 60 mph, how far do you go in 1 hour and 30 minutes?',
      es: 'Si conduces a 60 mph, ¿qué tan lejos vas en 1 hora y 30 minutos?',
      hi: 'यदि आप 60 मील प्रति घंटे की गति से ड्राइव करते हैं, तो आप 1 घंटे और 30 मिनट में कितनी दूर जाते हैं?',
    },
    options: [
      {
        text: { en: '90 miles', es: '90 millas', hi: '90 मील' },
        emoji: '🛣️',
        isCorrect: true,
        feedback: {
          en: 'Correct! 60 miles in 1 hour + 30 miles in 0.5 hours.',
          es: '¡Correcto! 60 millas en 1 hora + 30 millas en 0.5 horas.',
          hi: 'सही! 1 घंटे में 60 मील + 0.5 घंटे में 30 मील।',
        },
      },
      {
        text: { en: '60 miles', es: '60 millas', hi: '60 मील' },
        emoji: '🚗',
        isCorrect: false,
        feedback: {
          en: 'That is only for 1 hour.',
          es: 'Eso es solo por 1 hora.',
          hi: 'वह केवल 1 घंटे के लिए है।',
        },
        wrongReason: {
          en: 'You forgot the extra 30 minutes.',
          es: 'Olvidaste los 30 minutos extra.',
          hi: 'आप अतिरिक्त 30 मिनट भूल गए।',
        },
      },
      {
        text: { en: '120 miles', es: '120 millas', hi: '120 मील' },
        emoji: '🏎️',
        isCorrect: false,
        feedback: {
          en: 'That would be 2 hours.',
          es: 'Eso serían 2 horas.',
          hi: 'वह 2 घंटे होंगे।',
        },
        wrongReason: {
          en: 'You are driving for less than 2 hours.',
          es: 'Estás conduciendo por menos de 2 horas.',
          hi: 'आप 2 घंटे से कम समय के लिए गाड़ी चला रहे हैं।',
        },
      },
      {
        text: { en: '75 miles', es: '75 millas', hi: '75 मील' },
        emoji: '📏',
        isCorrect: false,
        feedback: {
          en: 'Check your math.',
          es: 'Revisa tus matemáticas.',
          hi: 'अपना गणित जांचें।',
        },
        wrongReason: {
          en: 'Half of 60 is 30, not 15.',
          es: 'La mitad de 60 es 30, no 15.',
          hi: '60 का आधा 30 है, 15 नहीं।',
        },
      },
    ],
    skill: 'logic',
    difficulty: 'hard',
    ageGroup: 'college',
  },
  {
    id: 'logic-hard-7',
    story: {
      en: 'Coding logic.',
      es: 'Lógica de codificación.',
      hi: 'कोडिंग तर्क।',
    },
    question: {
      en: 'x = 5; y = 10; x = y; y = x; What is y?',
      es: 'x = 5; y = 10; x = y; y = x; ¿Qué es y?',
      hi: 'x = 5; y = 10; x = y; y = x; y क्या है?',
    },
    options: [
      {
        text: { en: '10', es: '10', hi: '10' },
        emoji: '💻',
        isCorrect: true,
        feedback: {
          en: 'Correct! x becomes 10, then y becomes x (which is 10).',
          es: '¡Correcto! x se convierte en 10, luego y se convierte en x (que es 10).',
          hi: 'सही! x 10 हो जाता है, फिर y x बन जाता है (जो 10 है)।',
        },
      },
      {
        text: { en: '5', es: '5', hi: '5' },
        emoji: '❌',
        isCorrect: false,
        feedback: {
          en: 'The original value of x was lost.',
          es: 'El valor original de x se perdió.',
          hi: 'x का मूल मान खो गया था।',
        },
        wrongReason: {
          en: 'When x = y happened, x became 10. The 5 is gone.',
          es: 'Cuando sucedió x = y, x se convirtió en 10. El 5 se ha ido.',
          hi: 'जब x = y हुआ, तो x 10 हो गया। 5 चला गया है।',
        },
      },
      {
        text: { en: '15', es: '15', hi: '15' },
        emoji: '➕',
        isCorrect: false,
        feedback: {
          en: 'We are assigning, not adding.',
          es: 'Estamos asignando, no sumando.',
          hi: 'हम असाइन कर रहे हैं, जोड़ नहीं रहे हैं।',
        },
        wrongReason: {
          en: 'The = sign sets value, it does not add.',
          es: 'El signo = establece el valor, no suma.',
          hi: '= चिह्न मान सेट करता है, यह जोड़ता नहीं है।',
        },
      },
      {
        text: { en: 'Error', es: 'Error', hi: 'त्रुटि' },
        emoji: '⚠️',
        isCorrect: false,
        feedback: {
          en: 'This is valid code.',
          es: 'Este es un código válido.',
          hi: 'यह मान्य कोड है।',
        },
        wrongReason: {
          en: 'Variables can be reassigned.',
          es: 'Las variables se pueden reasignar.',
          hi: 'चर को फिर से असाइन किया जा सकता है।',
        },
      },
    ],
    skill: 'logic',
    difficulty: 'hard',
    ageGroup: 'college',
  },
  {
    id: 'logic-hard-8',
    story: {
      en: 'Spatial folding.',
      es: 'Plegado espacial.',
      hi: 'स्थानिक तह।',
    },
    question: {
      en: 'If you fold a square paper in half twice, how many layers are there?',
      es: 'Si doblas un papel cuadrado por la mitad dos veces, ¿cuántas capas hay?',
      hi: 'यदि आप एक चौकोर कागज को दो बार आधा मोड़ते हैं, तो कितनी परतें होती हैं?',
    },
    options: [
      {
        text: { en: '4', es: '4', hi: '4' },
        emoji: '📄',
        isCorrect: true,
        feedback: {
          en: 'Correct! 1 -> 2 -> 4.',
          es: '¡Correcto! 1 -> 2 -> 4.',
          hi: 'सही! 1 -> 2 -> 4.',
        },
      },
      {
        text: { en: '2', es: '2', hi: '2' },
        emoji: '✂️',
        isCorrect: false,
        feedback: {
          en: 'That is only one fold.',
          es: 'Eso es solo un pliegue.',
          hi: 'वह केवल एक तह है।',
        },
        wrongReason: {
          en: 'Each fold doubles the layers.',
          es: 'Cada pliegue duplica las capas.',
          hi: 'प्रत्येक तह परतों को दोगुना कर देती है।',
        },
      },
      {
        text: { en: '8', es: '8', hi: '8' },
        emoji: '📚',
        isCorrect: false,
        feedback: {
          en: 'That would be 3 folds.',
          es: 'Eso serían 3 pliegues.',
          hi: 'वह 3 तह होंगे।',
        },
        wrongReason: {
          en: '2 * 2 = 4.',
          es: '2 * 2 = 4.',
          hi: '2 * 2 = 4.',
        },
      },
      {
        text: { en: '6', es: '6', hi: '6' },
        emoji: '🎲',
        isCorrect: false,
        feedback: {
          en: 'Powers of 2 do not include 6.',
          es: 'Las potencias de 2 no incluyen 6.',
          hi: '2 की शक्तियों में 6 शामिल नहीं है।',
        },
        wrongReason: {
          en: 'Folding multiplies by 2, it does not add 2.',
          es: 'Doblar multiplica por 2, no suma 2.',
          hi: 'तह 2 से गुणा करता है, यह 2 नहीं जोड़ता है।',
        },
      },
    ],
    skill: 'logic',
    difficulty: 'hard',
    ageGroup: 'college',
  },
  {
    id: 'logic-hard-9',
    story: {
      en: 'Lateral thinking.',
      es: 'Pensamiento lateral.',
      hi: 'पार्श्व सोच।',
    },
    question: {
      en: 'A man pushes his car to a hotel and tells the owner he is bankrupt. Why?',
      es: 'Un hombre empuja su coche a un hotel y le dice al dueño que está en bancarrota. ¿Por qué?',
      hi: 'एक आदमी अपनी कार को एक होटल में धकेलता है और मालिक से कहता है कि वह दिवालिया हो गया है। क्यों?',
    },
    options: [
      {
        text: { en: 'He is playing Monopoly', es: 'Está jugando Monopoly', hi: 'वह एकाधिकार (Monopoly) खेल रहा है' },
        emoji: '🎲',
        isCorrect: true,
        feedback: {
          en: 'Correct! The car is a game piece.',
          es: '¡Correcto! El coche es una pieza de juego.',
          hi: 'सही! कार एक खेल का टुकड़ा है।',
        },
      },
      {
        text: { en: 'His car broke down', es: 'Su coche se averió', hi: 'उसकी कार खराब हो गई' },
        emoji: '🚗',
        isCorrect: false,
        feedback: {
          en: 'That explains pushing, but not bankruptcy.',
          es: 'Eso explica el empuje, pero no la bancarrota.',
          hi: 'यह धक्का देने की व्याख्या करता है, लेकिन दिवालियापन की नहीं।',
        },
        wrongReason: {
          en: 'Car repairs are expensive, but usually don\'t cause instant bankruptcy at a hotel.',
          es: 'Las reparaciones de automóviles son costosas, pero generalmente no causan bancarrota instantánea en un hotel.',
          hi: 'कार की मरम्मत महंगी है, लेकिन आमतौर पर होटल में तत्काल दिवालियापन का कारण नहीं बनती है।',
        },
      },
      {
        text: { en: 'He lost his wallet', es: 'Perdió su billetera', hi: 'उसने अपना बटुआ खो दिया' },
        emoji: '💸',
        isCorrect: false,
        feedback: {
          en: 'Why push the car then?',
          es: '¿Por qué empujar el coche entonces?',
          hi: 'फिर कार को धक्का क्यों दें?',
        },
        wrongReason: {
          en: 'The combination of pushing a car and a hotel implies a board game.',
          es: 'La combinación de empujar un coche y un hotel implica un juego de mesa.',
          hi: 'कार और होटल को धक्का देने का संयोजन एक बोर्ड गेम का तात्पर्य है।',
        },
      },
      {
        text: { en: 'The hotel is expensive', es: 'El hotel es caro', hi: 'होटल महंगा है' },
        emoji: '🏨',
        isCorrect: false,
        feedback: {
          en: 'Still doesn\'t explain pushing the car.',
          es: 'Todavía no explica empujar el coche.',
          hi: 'अभी भी कार को धक्का देने की व्याख्या नहीं करता है।',
        },
        wrongReason: {
          en: 'Think outside the box.',
          es: 'Piensa fuera de la caja.',
          hi: 'लीक से हटकर सोचें।',
        },
      },
    ],
    skill: 'logic',
    difficulty: 'hard',
    ageGroup: 'college',
  },
  {
    id: 'logic-hard-10',
    story: {
      en: 'Time zones.',
      es: 'Zonas horarias.',
      hi: 'समय क्षेत्र।',
    },
    question: {
      en: 'If it is noon in London, what time is it in New York (5 hours behind)?',
      es: 'Si es mediodía en Londres, ¿qué hora es en Nueva York (5 horas atrás)?',
      hi: 'यदि लंदन में दोपहर है, तो न्यूयॉर्क (5 घंटे पीछे) में क्या समय है?',
    },
    options: [
      {
        text: { en: '7:00 AM', es: '7:00 AM', hi: '7:00 AM' },
        emoji: '🌅',
        isCorrect: true,
        feedback: {
          en: 'Correct! 12:00 PM - 5 hours = 7:00 AM.',
          es: '¡Correcto! 12:00 PM - 5 horas = 7:00 AM.',
          hi: 'सही! 12:00 PM - 5 घंटे = 7:00 AM।',
        },
      },
      {
        text: { en: '5:00 PM', es: '5:00 PM', hi: '5:00 PM' },
        emoji: '🌇',
        isCorrect: false,
        feedback: {
          en: 'That would be 5 hours AHEAD.',
          es: 'Eso sería 5 horas ADELANTE.',
          hi: 'वह 5 घंटे आगे होगा।',
        },
        wrongReason: {
          en: 'New York is west of London, so it is earlier.',
          es: 'Nueva York está al oeste de Londres, por lo que es más temprano.',
          hi: 'न्यूयॉर्क लंदन के पश्चिम में है, इसलिए यह पहले है।',
        },
      },
      {
        text: { en: '12:00 AM', es: '12:00 AM', hi: '12:00 AM' },
        emoji: '🌙',
        isCorrect: false,
        feedback: {
          en: 'That is midnight.',
          es: 'Eso es medianoche.',
          hi: 'वह आधी रात है।',
        },
        wrongReason: {
          en: 'Noon is 12 PM. Subtracting 5 hours does not reach midnight.',
          es: 'El mediodía son las 12 PM. Restar 5 horas no llega a la medianoche.',
          hi: 'दोपहर 12 बजे है। 5 घंटे घटाने से आधी रात नहीं होती।',
        },
      },
      {
        text: { en: '10:00 AM', es: '10:00 AM', hi: '10:00 AM' },
        emoji: '🕙',
        isCorrect: false,
        feedback: {
          en: 'Check your subtraction.',
          es: 'Revisa tu resta.',
          hi: 'अपना घटाव जांचें।',
        },
        wrongReason: {
          en: '12 - 5 is 7.',
          es: '12 - 5 es 7.',
          hi: '12 - 5, 7 है।',
        },
      },
    ],
    skill: 'logic',
    difficulty: 'hard',
    ageGroup: 'college',
  },
];
