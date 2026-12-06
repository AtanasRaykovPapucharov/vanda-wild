// Drawing course: English text
export default {
  title: 'Drawing Course',
  intro: 'Seven modules and 24 lessons: from which pencil to pick, through proportion, perspective and light, to a whole drawing that tells a story. Every lesson has a short theory part, an exercise for real paper and a little quiz. Some also have an interactive exercise. Every step gives Jasmine skill points, and every finished module earns a gold coin.',
  credit: 'This course follows the structure and principles of the book “Drawing for the Absolute Beginner” by Mark and Mary Willenbrink (North Light Books, 2006). The texts and exercises here are retold and adapted for this gamebook. For the full demonstrations and illustrations, look for the original book.',
  modules: {
    m0: { title: 'Materials', desc: 'What you need before you begin. Few things, but the right ones.' },
    m1: { title: 'Sketching and Drawing', desc: 'A sketch is a question, a drawing is an answer. Four ways to ask.' },
    m2: { title: 'Principles of Good Drawing', desc: 'Drawing well means seeing well: shapes, proportions, angles, perspective.' },
    m3: { title: 'Values', desc: 'Light and dark: they make volume, mood and light.' },
    m4: { title: 'Practice: the World Around', desc: 'Nature, textures, animals and people, step by step.' },
    m5: { title: 'Composition', desc: 'How to arrange things so you lead the viewer’s eye.' },
    m6: { title: 'Let’s Draw', desc: 'Two projects that bring everything together.' }
  },
  lessons: {
    pencils: {
      title: 'Pencils',
      intro: 'A pencil looks simple, but each one has its own character. The core can be graphite, charcoal or carbon, and its hardness decides how light or dark the line will be.',
      points: [
        'H means hard: a light, thin line that keeps its point for a long time. B means soft: a dark, rich line that smudges easily. HB and F sit in the middle.',
        'You don’t need twenty pencils. Three are enough: 4H for light guidelines, HB for the main drawing and 4B for the darkest areas.',
        'Graphite erases easily, but the soft grades smudge too. Charcoal and carbon give a richer black, smudge even more and are hard to erase.',
        'A sharp point gives a thin line. A sharpener is quickest; a craft knife and sandpaper expose more graphite for broad strokes.'
      ],
      steps: [
        'Take every pencil you own and draw one small square with each, pressing equally hard.',
        'Arrange the squares from lightest to darkest and write the grade under each.',
        'Mark the ends of the three pencils you will use most with coloured tape, so you don’t have to hunt for the label.'
      ],
      tip: 'A soft pencil is like my voice when I sing fado: deep, dark, and it leaves a mark on everything. Save it for the end.',
      quiz: [{ q: 'Which pencil gives the darkest, softest line?', options: ['4H', 'HB', '4B'] }]
    },
    paper: {
      title: 'Paper, Erasers and Board',
      intro: 'Paper and erasers are the pencil’s quiet allies. A good base lets you press, erase and not be afraid.',
      points: [
        'A sketch pad is for trials and quick notes; heavier drawing paper (around 190 gsm) is for finished work. Choose acid-free paper so it won’t yellow.',
        'The texture of the paper is called its tooth. A medium tooth grips graphite well and is best for starting out.',
        'A kneaded eraser is pressed onto the paper rather than rubbed, and leaves almost no crumbs. A white vinyl eraser removes stubborn lines, and an erasing shield protects the areas around them.',
        'Don’t erase with the eraser on the end of your pencil: it often smears and stains. Put a hard, smooth board under your paper and a clean sheet under your hand.'
      ],
      steps: [
        'Cut an erasing shield from thin card: a card with a few small slots of different shapes.',
        'Lay down dense strokes with a soft pencil and erase a star into them through the shield.',
        'With the kneaded eraser, “lift” light spots out of the strokes by pressing, as if drawing with the eraser.'
      ],
      tip: 'An eraser is a brush for light. I paint my clouds with it.',
      quiz: [{ q: 'What is the gentlest way to use a kneaded eraser on paper?', options: ['Rub hard back and forth', 'Press it onto the paper', 'Wet it with water'] }]
    },
    grip: {
      title: 'Holding the Pencil',
      intro: 'A different grip gives a different line. A loose hand draws loosely, a tight hand draws precisely.',
      points: [
        'For broad, loose lines, hold the pencil from above, almost lying flat, and move your whole arm from the shoulder, not just the wrist.',
        'For thin, precise lines, hold it as for writing, with a sharp point and your hand resting lightly on the paper.',
        'Pressure decides the value: light pressure, light line; strong pressure, dark line. Practise the transitions.',
        'Start loose and light, and tighten the line towards the end, once you know where it should be.'
      ],
      steps: [
        'Fill half a page with long arcs, moving from the shoulder, with the pencil held from above.',
        'On the other half, write your name ten times, each time with less pressure.',
        'Draw one line that starts very light and ends at its darkest.'
      ],
      tip: 'If your wrist hurts, you’re drawing with your wrist. Draw with your shoulder, with your whole body, like in tango.',
      quiz: [{ q: 'How do you make broad, loose lines?', options: ['Pencil held as for writing', 'Pencil held from above, moving from the shoulder', 'Fingers only'] }]
    },
    structural: {
      title: 'Structural Sketch',
      intro: 'A structural sketch is the skeleton of a drawing. It asks: where is everything and how big is it? Light and shadow come later.',
      points: [
        'Draw lightly, with a hard pencil, so you can correct.',
        'Look for the placement and proportions of the elements, not for details.',
        'Horizontal and vertical guidelines align the parts with each other.',
        'A structural sketch is also a great warm-up before something more serious.'
      ],
      steps: [
        'Set three objects on a table: a cup, an apple and a book.',
        'With a 4H, outline only their basic shapes and their position relative to each other. No shading.',
        'Check with a horizontal guideline: which one is higher and which lower?'
      ],
      tip: 'Skeleton first, skin later. Nobody puts a coat on thin air.',
      quiz: [{ q: 'What matters most in a structural sketch?', options: ['Shadows and highlights', 'Placement and proportions', 'The signature'] }]
    },
    'values-sketch': {
      title: 'Value and Black-and-White Sketches',
      intro: 'A value sketch forgets about lines and looks at light and dark. A black-and-white sketch goes further: only pure black and pure white.',
      points: [
        'Squint: lines disappear and patches of light and shadow remain.',
        'Work in layers: leave the lightest areas white, lay a light overall tone, then the middle values and finally the darkest darks.',
        'In a black-and-white sketch (chiaroscuro) there are no outlines and no grey. Form is built only from black and white shapes.',
        'Put a sheet of paper under your hand so you don’t smudge the drawing.'
      ],
      steps: [
        'Place an object by the window and squint until you see only 3 or 4 patches.',
        'Make a layered value sketch in 10 minutes.',
        'Do the same in black and white only, filling the darks solidly with the soft pencil.'
      ],
      tip: 'Try “squint” on my paintings. You’ll see each one is a black-and-white sketch underneath.',
      quiz: [{ q: 'What has no place in a black-and-white sketch?', options: ['Black shapes', 'Middle greys and outlines', 'The white paper'] }]
    },
    'contour-sketch': {
      title: 'Contour Sketch and Combining',
      intro: 'A contour sketch describes form with line alone, like wire bent along its edges. The strongest drawings often combine several approaches.',
      points: [
        'You guide one line slowly along the outer edge and the inner edges of the form.',
        'Line weight can speak: thicker in shadow or in front, thinner in light or behind.',
        'You can start with a structural sketch and turn it into a value, black-and-white or contour drawing.',
        'To keep the paper clean, trace the structure onto a new sheet against a window or on a light box.'
      ],
      steps: [
        'Make a structural sketch of your shoe.',
        'Put a new sheet over it against the window and trace only the contour with a confident line.',
        'Thicken the lines on the shadow side.'
      ],
      tip: 'When a line knows where it comes from and where it’s going, it doesn’t need shading.',
      quiz: [{ q: 'How do you transfer a structural sketch to clean paper?', options: ['Against a window or with a light box', 'With the eraser', 'With scissors'] }]
    },
    shapes: {
      title: 'Basic Shapes',
      intro: 'Everything complex is made of simple shapes. An eye that sees circles, squares and triangles instead of “cat” or “house” draws more accurately.',
      points: [
        'Flat shapes are the circle, square and triangle. Solid forms are the sphere, cube, cylinder and cone.',
        'Begin every drawing with the largest shapes, then divide them into smaller ones.',
        'Don’t think of the object’s name. Think of its shape.',
        'Shapes are light guidelines that you later erase or hide under the values.'
      ],
      steps: [
        'Draw a teapot, a cat and a tree using only basic shapes.',
        'Turn a photo upside down and draw it without thinking about what it is.',
        'Compare: which drawing is more accurate?'
      ],
      tip: 'A cat is two pears and a triangle. Just don’t tell her.',
      quiz: [{ q: 'What should you see in order to draw more accurately?', options: ['The name of the object', 'The basic shapes', 'The colour of the background'] }]
    },
    proportions: {
      title: 'Proportions and Angles',
      intro: 'A believable drawing starts with correct proportions. You don’t measure centimetres, you measure how many times one thing fits into another.',
      points: [
        'Stretch your arm out fully, close one eye and “measure” part of the object between the pencil tip and your thumb.',
        'Compare: how many times does the height fit into the width? Carry the same ratio into your drawing.',
        'For angles, tilt the pencil along the object’s edge, hold the tilt and carry it over to the drawing.',
        'From a photo you can also measure with dividers, or proportional dividers if you want to enlarge.'
      ],
      steps: [
        'Measure a cup’s height and width with your pencil. Which is bigger, and by how much?',
        'Draw the cup, first marking those ratios with short ticks.',
        'Measure the angle of a roof across the street and carry it over.'
      ],
      tip: 'Your arm must be fully straight. Bend it and the proportions run away, like my eyes did when grandmother drew me.',
      quiz: [{ q: 'Why keep your arm fully straight when measuring with a pencil?', options: ['So it doesn’t get tired', 'So the distance to your eye is always the same', 'It looks nicer'] }]
    },
    persp1: {
      title: 'Perspective: Horizon and One Point',
      intro: 'Perspective creates the illusion of depth. Linear perspective uses lines that converge in the distance.',
      points: [
        'The horizon is at your eye level. Crouch and it drops; stand on a chair and it rises.',
        'Parallel lines moving away from you meet at a vanishing point on the horizon.',
        'In one-point perspective you face the object straight on: its front face is undistorted and the depth runs to one point.',
        'You see objects above the horizon from below, and those below it from above.'
      ],
      steps: [
        'Draw a horizon and a vanishing point near the middle.',
        'Draw three boxes: above the horizon, on it and below it, connecting their corners to the point.',
        'Draw a street or a corridor with one vanishing point.'
      ],
      tip: 'Move the horizon in the exercise and watch the boxes turn. Perspective is a matter of where you stand.',
      quiz: [{ q: 'Where is the horizon?', options: ['Always in the middle of the page', 'At your eye level', 'At the very top of the page'] }]
    },
    persp2: {
      title: 'Two and Three Vanishing Points',
      intro: 'When you look at the corner of a building, its horizontal edges run off in two directions, towards two vanishing points.',
      points: [
        'With two points, verticals stay vertical and horizontals run left and right towards the points.',
        'Points close together give strong, dramatic perspective and the object feels near. Points far apart make the object calm and distant.',
        'A third point, high or low, appears when you look up at a tall building or down from a height. Then the verticals converge too.',
        'Even when the horizon is hidden behind something, it still exists. Extend the parallel lines and you will find it.'
      ],
      steps: [
        'Draw a box with two points placed far apart, even off the page.',
        'Draw the same box with the points close together and compare the feeling.',
        'Sketch a tall building seen from below, with a third point high above it.'
      ],
      tip: 'Vanishing points often live off the page. Tape your sheet onto a bigger one and put them there.',
      quiz: [{ q: 'What happens when the two points are very close together?', options: ['The object looks distant and flat', 'The perspective gets strong and the object feels close', 'Nothing changes'] }]
    },
    atmosphere: {
      title: 'Atmospheric Perspective',
      intro: 'The air between us and faraway things works like a thin veil. That is why the distance is lighter, softer and less detailed.',
      points: [
        'Near objects have strong contrast, solid darks and crisp edges.',
        'Distant objects are paler, with weaker contrast and soft edges.',
        'With a pencil this means: strong pressure and details in front, light pressure and simplification behind.',
        'Combine it with linear perspective and the space becomes deep.'
      ],
      steps: [
        'Draw three hills, one behind the other.',
        'Make the front one darkest and grassy, the middle one lighter and the back one barely visible.',
        'Add a crisp tree in front and a distant tree as a mere patch.'
      ],
      tip: 'Look at the bowl of hills above Samodivets in the morning: each hill is one step lighter than the last.',
      quiz: [{ q: 'How do distant objects look?', options: ['Darker and sharper', 'Lighter and less detailed', 'Just like near ones'] }]
    },
    ellipses: {
      title: 'Ellipses and Reflections',
      intro: 'A circle seen in perspective becomes an ellipse. Cups, jars, wheels and vases are full of ellipses.',
      points: [
        'The closer a circle is to eye level, the narrower the ellipse. Exactly at eye level it becomes a straight line.',
        'An ellipse is symmetrical, with smooth, rounded ends, never pointed corners.',
        'A handy method: draw a square in perspective and fit the ellipse inside it.',
        'In calm water a reflection is a mirror image straight below the object; in waves it breaks into strips.'
      ],
      steps: [
        'Draw a cup from the side and see how the top ellipse is narrower than the base.',
        'Draw five ellipses in a row, from almost a circle to almost a line.',
        'Draw a boat and its reflection in calm water, then in waves.'
      ],
      tip: 'An ellipse has no sharp ends. I keep sharp things for my tongue.',
      quiz: [{ q: 'What happens to a cup’s ellipse when you raise it to eye level?', options: ['It gets wider', 'It gets narrower, almost a line', 'It becomes a square'] }]
    },
    contrast: {
      title: 'Contrast and the Value Scale',
      intro: 'Value is how light or dark something is. Contrast is the difference between values. Without contrast a drawing stays pale and flat.',
      points: [
        'The strongest contrast is where the lightest light meets the darkest dark.',
        'Values are relative: the same grey looks darker next to white and lighter next to black.',
        'Make a scale from white to black and compare it with your subject by looking through small holes in it.',
        'Start by leaving the lightest areas white, then look for the darks around them, and finish with the middle values.'
      ],
      steps: [
        'Draw a rectangle, divide it into 7 fields and fill them from white to black.',
        'Punch a small hole in each field and compare an object’s values through them.',
        'Draw a white cup on a dark background and a dark cup on a light background.'
      ],
      tip: 'My white doves shine because it’s dark around them. Light is drawn with darkness.',
      quiz: [{ q: 'Why does the same grey look different on white and on black?', options: ['Because values are relative', 'Because of the pencil', 'It doesn’t look different'] }]
    },
    strokes: {
      title: 'Strokes: How Values Are Made',
      intro: 'You can’t pour paint with a pencil. Value is made of lines, and the way you lay them down tells the story of the surface.',
      points: [
        'Parallel hatching is simple and clean. Density and pressure decide the value.',
        'Cross-hatching adds a second layer at another angle for a darker value.',
        'Back-and-forth strokes without lifting the pencil are quick and soft. Dots, little circles and scribbles give texture.',
        'The direction of the strokes follows the object: along the grain of wood, along the curve of a cat’s back.'
      ],
      steps: [
        'Make six small squares with different strokes: parallel, cross-hatch, back and forth, dots, circles, scribble.',
        'Repeat each one with a 4H, an HB and a 4B.',
        'Draw an apple with strokes that follow its curve.'
      ],
      tip: 'Strokes are like tango steps: direction is everything.',
      quiz: [{ q: 'Which way do the strokes go when you draw wood?', options: ['Always horizontal', 'Along the grain', 'Any way at all'] }]
    },
    light: {
      title: 'Light and Shadow',
      intro: 'For a drawing to be convincing, you must know where the light comes from. It decides where every light and every dark area falls.',
      points: [
        'The light source is the sun, a lamp or a window. Light usually comes from above.',
        'The highlight is the brightest spot, where light bounces off the object.',
        'The form shadow is the dark side of the object itself. The cast shadow is the one the object throws onto another surface.',
        'Reflected light bounces off the table and gently lightens the shadow from below. A cast shadow is darkest right next to the object.'
      ],
      steps: [
        'Put a ball or an orange under a lamp.',
        'Label: highlight, form shadow, reflected light, cast shadow.',
        'Draw it, then move the lamp and draw it again.'
      ],
      tip: 'Drag the sun in the exercise. A shadow always runs from the light, like a cat from water.',
      quiz: [{ q: 'Where is the darkest part of a cast shadow?', options: ['Furthest from the object', 'Where the object touches the surface', 'It’s the same everywhere'] }]
    },
    nature: {
      title: 'Clouds, Grass and Trees',
      intro: 'Nature doesn’t like straight lines. Clouds and leaves are drawn with patches and rhythm rather than with outlines.',
      points: [
        'Clouds: darken the sky around them and leave them white; shape their edges with the eraser.',
        'Grass: short upward strokes, dense and dark in front, sparse and light behind.',
        'Leafy trees: first the silhouette and the big masses of foliage, then light and dark across the masses, not leaf by leaf.',
        'Evergreens: a triangular silhouette of zigzag branches, darker towards the trunk.'
      ],
      steps: [
        'Draw a sky with three clouds, shaping their light edges with the eraser.',
        'Draw a strip of grass that fades into the distance.',
        'Draw one leafy tree and one evergreen on a hill.'
      ],
      tip: 'Don’t draw the leaves. Draw the wind in them.',
      quiz: [{ q: 'How do you draw the crown of a leafy tree?', options: ['Leaf by leaf', 'In big masses of light and dark', 'With an outline only'] }]
    },
    textures: {
      title: 'Textures: Brick, Stone, Wood, Rocks',
      intro: 'Texture tells the viewer what they would feel under their fingers. Rough, smooth and cracked are drawn in different ways.',
      points: [
        'Bricks: rows offset by half a brick. Don’t draw every brick; let some get lost in the light.',
        'Stone: irregular shapes with dark joints and light top edges.',
        'Wood: strokes along the grain, with knots and cracks.',
        'Rocks: think of them as boxes with flat sides. A light top, darker sides and dark crevices.'
      ],
      steps: [
        'Draw four squares: brick, stone, wood and rock.',
        'Use a different kind of stroke for each.',
        'Draw an old fence or wall that combines two textures.'
      ],
      tip: 'Touch the thing before you draw it. The hand remembers better than the eye.',
      quiz: [{ q: 'What is the best way to think of a rock?', options: ['As a sphere', 'As a box with flat sides', 'As a line'] }]
    },
    animals: {
      title: 'Animals: from Circles to Fur',
      intro: 'Animals move, so begin with simple shapes and the gesture. Fur comes last.',
      points: [
        'A cat face-on: a circle for the head, triangles for the ears. The eyes sit lower than you think.',
        'In profile: an oval for the body, a circle for the head, lines for the legs. Check proportions: how many heads long is the body?',
        'Dogs, cows, swans: every animal has its own basic shapes. Find them first.',
        'Fur is drawn with short strokes in the direction it grows, darker in the shadows.'
      ],
      steps: [
        'Draw 5 quick gestures of an animal (cat, dog or bird), 30 seconds each.',
        'Pick one and build it from basic shapes.',
        'Finish it with strokes following the direction of the fur or feathers.'
      ],
      tip: 'My cats never pose. That’s why I draw them when they sleep.',
      quiz: [{ q: 'What do you start an animal drawing with?', options: ['The fur', 'The basic shapes and the gesture', 'The eyes'] }]
    },
    figure: {
      title: 'The Human Figure',
      intro: 'People differ, but their bodies follow common proportions. The unit of measure is the head.',
      points: [
        'An adult is about seven and a half heads tall. The legs make up almost half the height.',
        'Arms hanging down reach the middle of the thigh, and the elbows are around the waist.',
        'A small child is about four to five heads tall: the head is large compared with the body. The body catches up over the years.',
        'Start with the line of action and simple shapes for the head, ribcage and pelvis, then add arms and legs.'
      ],
      steps: [
        'Draw a figure from ovals and cylinders, 7.5 heads tall, marking the heads with ticks.',
        'Next to it, draw a child 5 heads tall.',
        'From a photo, draw a person walking, starting with the line of action.'
      ],
      tip: 'Sit in a café and draw people. They’re the best models, because they don’t know they’re posing.',
      quiz: [{ q: 'About how many heads tall is an adult?', options: ['Four', 'Seven and a half', 'Twelve'] }]
    },
    face: {
      title: 'The Face',
      intro: 'Most faces share similar proportions; the difference is in the features. If the scheme is right, the likeness comes more easily.',
      points: [
        'The eyes are halfway down the head. There is room for one more eye between them, and the face is about five eyes wide.',
        'The bottom of the nose is halfway between the eyes and the chin; the mouth is about a third of the way from nose to chin.',
        'The ears sit between the line of the brows and the bottom of the nose.',
        'In a child the eyes are below the middle and the forehead is big. In an older person the nose and ears look larger and the chin longer.'
      ],
      steps: [
        'Draw an oval and the guidelines from the lesson.',
        'Draw yourself in a mirror using those lines.',
        'Draw the same face as a child and as an older person.'
      ],
      tip: 'The mirror is the most honest teacher. Look at your drawing in the mirror too: the mistakes jump out at once.',
      quiz: [{ q: 'Where are a child’s eyes?', options: ['A little below the middle of the head', 'At the very top of the head', 'Just under the nose'] }]
    },
    arranging: {
      title: 'Arranging the Elements',
      intro: 'A good composition is planned. It leads the viewer through the picture and doesn’t leave them indifferent.',
      points: [
        'Symmetry is orderly but often dull. Asymmetry looks livelier and more natural.',
        'Divide the page into nine equal parts and place the main elements near the crossing points.',
        'Don’t cut the picture exactly in half with the horizon.',
        'Before the big drawing, make a few small sketches (thumbnails) with different arrangements of light and dark.'
      ],
      steps: [
        'Make 4 matchbox-sized thumbnails of the same landscape.',
        'In each one, move the main subject and the horizon.',
        'Pick the best and draw it large.'
      ],
      tip: 'Lay the grid over my paintings. You’ll see that even a wild one follows some rules when nobody is looking.',
      quiz: [{ q: 'Why does an asymmetrical composition usually work better?', options: ['It looks livelier and more natural', 'It is easier to draw', 'It doesn’t work better'] }]
    },
    elements: {
      title: 'Number of Elements, Cropping and Tangents',
      intro: 'Small decisions make a big difference: how many things there are, where the frame crops them and where they touch.',
      points: [
        'An odd number of elements (three, five) is usually more interesting than an even one: the eye circles around instead of jumping between two things.',
        'With a card frame or your fingers you choose the crop before you begin. A horizontal format is calm, a vertical one tall and dramatic.',
        'Leading lines (a road, a fence, a river) bring the eye into the picture. Make sure they don’t lead it out.',
        'A tangent is an unfortunate meeting of two lines or shapes, like a tree exactly at the corner of a house. Separate them or overlap them.'
      ],
      steps: [
        'Make a viewfinder: a card with a rectangular window.',
        'Look around the room through it and draw three different crops.',
        'Draw a landscape with a road leading to three trees, with no tangents at all.'
      ],
      tip: 'If two things touch at the edge, separate them or let them truly embrace. A half-touch confuses.',
      quiz: [{ q: 'What is a tangent in composition?', options: ['A line that leads the eye', 'An unfortunate meeting of two lines or shapes', 'A type of pencil'] }]
    },
    'still-life': {
      title: 'A Still Life from Start to Finish',
      intro: 'A still life is the best teacher: the objects don’t move and the light is easy to control.',
      points: [
        'Arrange 3 objects with different shapes and textures, such as a metal jug, a fruit and a folded cloth.',
        'One lamp from the side gives clear shadows.',
        'Order of work: thumbnail, structural sketch, values from light to dark, then details and textures last.',
        'Metal reflects everything around it: strong contrast, sharp highlights, dark reflections.'
      ],
      steps: [
        'Make a thumbnail and choose the composition.',
        'Make a structural sketch with a 4H and check proportions with your pencil.',
        'Lay in the values in layers and finish by lifting the highlights out with the eraser.'
      ],
      tip: 'Put one object you love in the still life. It will show.',
      quiz: [{ q: 'What comes last in a still life?', options: ['The structural sketch', 'Details and highlights', 'The thumbnail'] }]
    },
    landscape: {
      title: 'A Landscape That Tells a Story',
      intro: 'A landscape is a place, but a good landscape is also a story: what happened here, and what will happen?',
      points: [
        'Choose a main subject and give it a place on the thirds.',
        'Use atmospheric perspective: dark and crisp in front, light and soft behind.',
        'Add a small story: footprints in the snow, an abandoned bicycle, a lit window.',
        'In a seascape, place the horizon low or high, but not in the middle. The water repeats the colour of the sky, only a little darker.'
      ],
      steps: [
        'Make three thumbnails of the same place, each with a different story.',
        'Draw the chosen one, going through every layer of the course.',
        'Show it to someone and ask what story they see.'
      ],
      tip: 'I painted Samodivets with sheet music and letters because my town sings to me. What does your place sing?',
      quiz: [{ q: 'How do you strengthen depth in a landscape?', options: ['With the same values everywhere', 'With atmospheric perspective: dark in front, light behind', 'With more frames'] }]
    }
  }
}
