/* ==========================================================
   MochiPop — Built-in Question Banks (Zero Backend / Zero DB)
   - Spin a Challenge: 18 prompts
   - Emoji Guess:      20 puzzles
   - This or That:     20 dilemmas
   - Word Rush:        20 rounds
   Total: 78 ready-to-play team activities!
   ========================================================== */

window.GAME_DATA = {
  spin: [
    {
      label: "Desk Show",
      color: "#FFD1E6",
      category: "Show & Tell",
      seconds: 30,
      prompt: "Grab the nearest object to your left and pitch it like it's a luxury product worth $1,000!"
    },
    {
      label: "Compliment",
      color: "#FFF0A8",
      category: "Wholesome",
      seconds: 30,
      prompt: "Give a genuine, specific compliment to the person speaking right before you (or someone random on the team)."
    },
    {
      label: "Sound FX",
      color: "#C9F5E4",
      category: "Silly",
      seconds: 20,
      prompt: "Make the sound effect of a tiny robot waking up on a Monday morning without any coffee."
    },
    {
      label: "Doodle Fast",
      color: "#D2EBFF",
      category: "Creative",
      seconds: 45,
      prompt: "Draw our team mascot in 30 seconds on paper (or sticky note) and hold it up for the big reveal!"
    },
    {
      label: "Emoji Bio",
      color: "#E2D4FF",
      category: "Icebreaker",
      seconds: 30,
      prompt: "Describe your current mood or job role using ONLY three emojis in chat—or act them out!"
    },
    {
      label: "Rhyme Time",
      color: "#FFDCC2",
      category: "Wordplay",
      seconds: 30,
      prompt: "Say one cheerful rhyming couplet about today's meeting, snack break, or weather."
    },
    {
      label: "Stretch!",
      color: "#C9F5E4",
      category: "Energizer",
      seconds: 30,
      prompt: "Everyone stand up, reach for the ceiling like a sleepy cat, and shake out your hands for 15 seconds!"
    },
    {
      label: "Movie Pitch",
      color: "#FFD1E6",
      category: "Storytelling",
      seconds: 45,
      prompt: "In 20 seconds, pitch a blockbuster movie based on what you ate for breakfast (or lunch)."
    },
    {
      label: "Unpopular?",
      color: "#FFF0A8",
      category: "Hot Take",
      seconds: 30,
      prompt: "Share your most harmless unpopular opinion (example: 'cereal is a soup' or 'cold pizza wins')."
    },
    {
      label: "Time Travel",
      color: "#D2EBFF",
      category: "Imagine",
      seconds: 30,
      prompt: "If you could teleport for a 15-minute coffee break anywhere in the world right now, where would you go?"
    },
    {
      label: "Freeze Pose",
      color: "#E2D4FF",
      category: "Silly",
      seconds: 15,
      prompt: "On the count of 3, everyone strike a superhero victory pose and freeze for 5 full seconds!"
    },
    {
      label: "Taboo Intro",
      color: "#FFDCC2",
      category: "Challenge",
      seconds: 30,
      prompt: "Explain what you're working on this week without using the words: work, meeting, project, or email."
    },
    {
      label: "DJ Pick",
      color: "#FFD1E6",
      category: "Fun Vibe",
      seconds: 25,
      prompt: "Pick a walk-on theme song that should play every time our team finishes a tough task!"
    },
    {
      label: "Tiny Win",
      color: "#C9F5E4",
      category: "Gratitude",
      seconds: 30,
      prompt: "Share one tiny win from the last 48 hours—even if it's just drinking enough water or finding matching socks."
    },
    {
      label: "Alphabet",
      color: "#FFF0A8",
      category: "Speed",
      seconds: 30,
      prompt: "Say one thing you love starting with the first letter of your first name—in under 5 seconds!"
    },
    {
      label: "Weather You",
      color: "#D2EBFF",
      category: "Check-In",
      seconds: 25,
      prompt: "If your energy level right now were a weather forecast (e.g., sunny with stray clouds), what would it be?"
    },
    {
      label: "No-Blink",
      color: "#E2D4FF",
      category: "Mini Duel",
      seconds: 20,
      prompt: "Pick a challenger! Friendly staring contest—first person to blink or giggle loses an imaginary cookie."
    },
    {
      label: "Two Truths",
      color: "#FFDCC2",
      category: "Classic",
      seconds: 45,
      prompt: "Share two quick truths and one cute lie about yourself. The team gets 15 seconds to guess the lie!"
    }
  ],

  emoji: [
    {
      emojis: "🦁👑",
      answer: "The Lion King",
      category: "Movie",
      hint: "A classic animated tale about a royal cub in Africa.",
      choices: ["The Lion King", "Madagascar", "The Jungle Book", "Zootopia"]
    },
    {
      emojis: "🕷️🧑",
      answer: "Spider-Man",
      category: "Superhero",
      hint: "Friendly neighborhood web-slinger.",
      choices: ["Spider-Man", "Ant-Man", "Batman", "Aquaman"]
    },
    {
      emojis: "❄️👸⛄",
      answer: "Frozen",
      category: "Movie",
      hint: "Let it go... with a cheerful snowman sidekick.",
      choices: ["Frozen", "Ice Age", "Tangled", "Brave"]
    },
    {
      emojis: "🔍🐠",
      answer: "Finding Nemo",
      category: "Movie",
      hint: "Just keep swimming across the ocean!",
      choices: ["Finding Nemo", "Shark Tale", "The Little Mermaid", "Moana"]
    },
    {
      emojis: "🏠🎈👴",
      answer: "Up",
      category: "Movie",
      hint: "A floating house lifted by thousands of colorful balloons.",
      choices: ["Up", "Inside Out", "Soul", "Ratatouille"]
    },
    {
      emojis: "🧑‍🍳🐀🇫🇷",
      answer: "Ratatouille",
      category: "Movie",
      hint: "Anyone can cook—even in Paris!",
      choices: ["Ratatouille", "Chef", "Julie & Julia", "Kung Fu Panda"]
    },
    {
      emojis: "☕️🍩",
      answer: "Coffee & Donuts",
      category: "Food & Drink",
      hint: "A classic morning break combo.",
      choices: ["Coffee & Donuts", "Tea & Toast", "Milk & Cookies", "Hot Cocoa"]
    },
    {
      emojis: "🌮📅",
      answer: "Taco Tuesday",
      category: "Phrase",
      hint: "The happiest crunchy day of the week.",
      choices: ["Taco Tuesday", "Casual Friday", "Pizza Night", "Cheat Day"]
    },
    {
      emojis: "🌧️🌈",
      answer: "After the Rain Comes a Rainbow",
      category: "Phrase",
      hint: "Things look brighter once the storm passes.",
      choices: [
        "After the Rain Comes a Rainbow",
        "Under the Weather",
        "Every Cloud Has a Lining",
        "Singing in the Rain"
      ]
    },
    {
      emojis: "🧊💔",
      answer: "Break the Ice",
      category: "Idiom",
      hint: "Literally what this game is helping us do!",
      choices: ["Break the Ice", "Cold Shoulder", "Thin Ice", "Heart of Ice"]
    },
    {
      emojis: "🍰🚶",
      answer: "Piece of Cake",
      category: "Idiom",
      hint: "Something super easy to do.",
      choices: ["Piece of Cake", "Walk the Talk", "Sweet Tooth", "Birthday Treat"]
    },
    {
      emojis: "⏰✈️",
      answer: "Time Flies",
      category: "Idiom",
      hint: "When you're having fun in a team break...",
      choices: ["Time Flies", "Jet Lag", "Early Bird", "Last Call"]
    },
    {
      emojis: "🌙🚶",
      answer: "Moonwalk",
      category: "Dance / Pop Culture",
      hint: "A legendary smooth backward dance slide.",
      choices: ["Moonwalk", "Spacewalk", "Midnight Stroll", "Starlight Express"]
    },
    {
      emojis: "🌭",
      answer: "Hot Dog",
      category: "Food",
      hint: "A ballpark favorite—sometimes debated if it's a sandwich.",
      choices: ["Hot Dog", "Corn Dog", "Chili Bowl", "Burger Melt"]
    },
    {
      emojis: "🐝🍯",
      answer: "Honeybee",
      category: "Animal",
      hint: "Busy buzzing pollinator that makes sweet golden nectar.",
      choices: ["Honeybee", "Hummingbird", "Butterfly", "Bumblebear"]
    },
    {
      emojis: "🐼🥋",
      answer: "Kung Fu Panda",
      category: "Movie",
      hint: "A noodle-loving panda becomes the Dragon Warrior.",
      choices: ["Kung Fu Panda", "Karate Kid", "Turning Red", "Mulan"]
    },
    {
      emojis: "🦖🏞️",
      answer: "Jurassic Park",
      category: "Movie",
      hint: "Life finds a way on an island full of dinosaurs.",
      choices: ["Jurassic Park", "King Kong", "Ice Age", "Night at the Museum"]
    },
    {
      emojis: "🧙⚡👓",
      answer: "Harry Potter",
      category: "Book / Movie",
      hint: "A young wizard heading off to Hogwarts.",
      choices: ["Harry Potter", "Merlin", "Lord of the Rings", "Doctor Strange"]
    },
    {
      emojis: "💻☕🐞",
      answer: "Debugging Code",
      category: "Office Life",
      hint: "Sipping caffeine while hunting down sneaky software glitches.",
      choices: ["Debugging Code", "Coffee Spill", "Tech Support", "System Reboot"]
    },
    {
      emojis: "🔇👋",
      answer: "You're on Mute!",
      category: "Office Life",
      hint: "The most famous sentence in video call history.",
      choices: ["You're on Mute!", "See You Tomorrow", "Bad Wi-Fi", "Camera Off"]
    }
  ],

  thisOrThat: [
    {
      category: "Mornings",
      a: { label: "Coffee", emoji: "☕" },
      b: { label: "Matcha / Tea", emoji: "🍵" },
      followUp: "Bonus: Iced or hot—even in winter?"
    },
    {
      category: "Snacks",
      a: { label: "Sweet Treats", emoji: "🧁" },
      b: { label: "Salty Crunch", emoji: "🥨" },
      followUp: "What's your #1 desk snack right now?"
    },
    {
      category: "Work Style",
      a: { label: "Early Bird", emoji: "🌅" },
      b: { label: "Night Owl", emoji: "🦉" },
      followUp: "When is your brain's peak superpower hour?"
    },
    {
      category: "Pets",
      a: { label: "Cats", emoji: "🐱" },
      b: { label: "Dogs", emoji: "🐶" },
      followUp: "Bonus round: shout out any pet names in the room!"
    },
    {
      category: "Travel",
      a: { label: "Beach Retreat", emoji: "🏖️" },
      b: { label: "Mountain Cabin", emoji: "🏔️" },
      followUp: "What's the first thing you pack?"
    },
    {
      category: "Pizza Debate",
      a: { label: "Pineapple YES", emoji: "🍍" },
      b: { label: "Pineapple NO", emoji: "🙅" },
      followUp: "Keep it friendly—pizza peace treaty required!"
    },
    {
      category: "Seasons",
      a: { label: "Cozy Autumn", emoji: "🍂" },
      b: { label: "Sunny Spring", emoji: "🌸" },
      followUp: "Best seasonal drink or smell?"
    },
    {
      category: "Superpowers",
      a: { label: "Fly Anywhere", emoji: "🪽" },
      b: { label: "Teleport Instantly", emoji: "✨" },
      followUp: "Where's your very first test trip?"
    },
    {
      category: "Meetings",
      a: { label: "Quick Voice Call", emoji: "📞" },
      b: { label: "Clear Text Message", emoji: "💬" },
      followUp: "What emoji softens a work message instantly?"
    },
    {
      category: "Weekends",
      a: { label: "Plan Every Hour", emoji: "📋" },
      b: { label: "Go With the Flow", emoji: "🌊" },
      followUp: "What does a 10/10 Sunday look like for you?"
    },
    {
      category: "Entertainment",
      a: { label: "Watch a Movie", emoji: "🎬" },
      b: { label: "Binge a Series", emoji: "📺" },
      followUp: "Drop one comfort rewatch recommendation!"
    },
    {
      category: "Food",
      a: { label: "Tacos", emoji: "🌮" },
      b: { label: "Sushi", emoji: "🍣" },
      followUp: "Crunchy or soft? Salmon or veggie?"
    },
    {
      category: "Tech",
      a: { label: "Dark Mode", emoji: "🌙" },
      b: { label: "Light Mode", emoji: "☀️" },
      followUp: "Does anyone change it depending on time of day?"
    },
    {
      category: "Creativity",
      a: { label: "Paper Notebook", emoji: "📓" },
      b: { label: "Digital Notes", emoji: "💻" },
      followUp: "Are you a highlighter fan or a sticky-note collector?"
    },
    {
      category: "Time Travel",
      a: { label: "Visit the Past", emoji: "🏛️" },
      b: { label: "Visit the Future", emoji: "🚀" },
      followUp: "Which year are you typing into the time machine?"
    },
    {
      category: "Breakfast",
      a: { label: "Pancakes", emoji: "🥞" },
      b: { label: "Waffles", emoji: "🧇" },
      followUp: "Toppings check: berries, chocolate chips, or pure syrup?"
    },
    {
      category: "Music",
      a: { label: "Lo-Fi / Chill", emoji: "🎧" },
      b: { label: "Upbeat Pop", emoji: "🎉" },
      followUp: "Do you work better with lyrics or instrumental beats?"
    },
    {
      category: "Shopping",
      a: { label: "Browse In-Store", emoji: "🛍️" },
      b: { label: "Click & Ship", emoji: "📦" },
      followUp: "What's the cutest unnecessary thing you bought recently?"
    },
    {
      category: "Dessert",
      a: { label: "Ice Cream", emoji: "🍦" },
      b: { label: "Cookies", emoji: "🍪" },
      followUp: "Favorite flavor—no judgment allowed!"
    },
    {
      category: "Games",
      a: { label: "Board Games", emoji: "🎲" },
      b: { label: "Video Games", emoji: "🎮" },
      followUp: "Co-op teamwork or friendly competition?"
    }
  ],

  wordRush: [
    {
      category: "Yummy Foods & Snacks",
      letter: "S",
      difficulty: "Easy",
      examples: ["Strawberry", "Sushi", "Soup", "Sandwich", "Scone"]
    },
    {
      category: "Animals (Cute or Wild)",
      letter: "P",
      difficulty: "Easy",
      examples: ["Panda", "Penguin", "Puppy", "Parrot", "Polar Bear"]
    },
    {
      category: "Things in a Kitchen",
      letter: "B",
      difficulty: "Easy",
      examples: ["Blender", "Bowl", "Butter", "Baking Sheet", "Bread"]
    },
    {
      category: "Countries or Cities",
      letter: "M",
      difficulty: "Medium",
      examples: ["Mexico", "Madrid", "Melbourne", "Morocco", "Miami"]
    },
    {
      category: "Things You Take on Vacation",
      letter: "C",
      difficulty: "Easy",
      examples: ["Camera", "Charger", "Cap", "Cardigan", "Comfy Shoes"]
    },
    {
      category: "Office & Desk Items",
      letter: "P",
      difficulty: "Easy",
      examples: ["Pen", "Post-its", "Paperclip", "Planner", "Phone"]
    },
    {
      category: "Fruits & Veggies",
      letter: "A",
      difficulty: "Easy",
      examples: ["Apple", "Avocado", "Apricot", "Asparagus", "Artichoke"]
    },
    {
      category: "Happy / Positive Words",
      letter: "G",
      difficulty: "Medium",
      examples: ["Gleeful", "Grateful", "Glowing", "Generous", "Groovy"]
    },
    {
      category: "Things That Are Round",
      letter: "B",
      difficulty: "Easy",
      examples: ["Bubble", "Basketball", "Button", "Bagel", "Balloon"]
    },
    {
      category: "Movies, Shows or Cartoons",
      letter: "T",
      difficulty: "Medium",
      examples: ["Toy Story", "Titanic", "Tangled", "The Office", "Totoro"]
    },
    {
      category: "Colors, Fabrics or Fashion",
      letter: "L",
      difficulty: "Medium",
      examples: ["Lavender", "Linen", "Lemon", "Loafers", "Lace"]
    },
    {
      category: "Things Found in Nature",
      letter: "R",
      difficulty: "Easy",
      examples: ["Rainbow", "River", "Rock", "Rose", "Raindrop"]
    },
    {
      category: "Drinks & Desserts",
      letter: "C",
      difficulty: "Easy",
      examples: ["Cake", "Cocoa", "Cupcake", "Chai", "Cheesecake"]
    },
    {
      category: "Hobbies & Weekend Activities",
      letter: "D",
      difficulty: "Medium",
      examples: ["Drawing", "Dancing", "DIY Crafts", "Daydreaming", "Diving"]
    },
    {
      category: "Things That Make Sound",
      letter: "W",
      difficulty: "Wild",
      examples: ["Whistle", "Waterfall", "Wind Chime", "Wasp", "Waves"]
    },
    {
      category: "Jobs or Dream Careers",
      letter: "A",
      difficulty: "Medium",
      examples: ["Astronaut", "Architect", "Artist", "Animator", "Actor"]
    },
    {
      category: "Space, Weather or Sky Things",
      letter: "S",
      difficulty: "Easy",
      examples: ["Star", "Sun", "Satellite", "Snowflake", "Sunset"]
    },
    {
      category: "School Subjects & Skills",
      letter: "M",
      difficulty: "Easy",
      examples: ["Math", "Music", "Marketing", "Magic", "Memory"]
    },
    {
      category: "Things You Can Hold in One Hand",
      letter: "K",
      difficulty: "Wild",
      examples: ["Key", "Kiwi", "Keychain", "Knob", "Kleenex"]
    },
    {
      category: "Something Soft or Cozy",
      letter: "F",
      difficulty: "Wild",
      examples: ["Fleece", "Feather", "Fluffy Sock", "Foam", "Fur Pillow"]
    }
  ]
};
