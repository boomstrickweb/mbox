import React, { useState, useEffect } from 'react';
import { ArrowLeft, HelpCircle, DollarSign, Phone, Users, SplitSquareHorizontal, Trophy, Target } from 'lucide-react';

interface Question {
  level: number;
  text: string;
  options: string[];
  correctAnswer: number;
  prize: string;
}

interface Lifeline {
  type: '50-50' | 'phone' | 'audience';
  used: boolean;
}

// All available questions - will be shuffled for each game
const allQuestions = [
  {
    text: "What is the largest bird in the world (by height and weight)?",
    options: ["Emu", "Andean Condor", "Ostrich", "Southern Cassowary"],
    correctAnswer: 2
  },
  {
    text: "Which planet has the most moons in our solar system (as of 2023)?",
    options: ["Saturn", "Jupiter", "Uranus", "Neptune"],
    correctAnswer: 0
  },
  {
    text: "The process by which plants make their own food using sunlight is called?",
    options: ["Respiration", "Transpiration", "Germination", "Photosynthesis"],
    correctAnswer: 3
  },
  {
    text: "In which sport would you perform a \"salchow\" or a \"lutz\"?",
    options: ["Gymnastics", "Figure Skating", "Ski Jumping", "Diving"],
    correctAnswer: 1
  },
  {
    text: "What is the primary ingredient in traditional hummus?",
    options: ["Lentils", "Fava Beans", "Chickpeas", "Eggplant"],
    correctAnswer: 2
  },
  {
    text: "Which instrument is known as the \"king of instruments\"?",
    options: ["Violin", "Piano", "Pipe Organ", "Cello"],
    correctAnswer: 2
  },
  {
    text: "Who was the Greek god of the sea?",
    options: ["Zeus", "Poseidon", "Hades", "Apollo"],
    correctAnswer: 1
  },
  {
    text: "The economic term \"GDP\" stands for:",
    options: ["Gross Domestic Product", "General Development Plan", "Government Debt Percentage", "Global Distribution Protocol"],
    correctAnswer: 0
  },
  {
    text: "Which blood type is known as the \"universal donor\"?",
    options: ["A+", "B-", "AB+", "O-"],
    correctAnswer: 3
  },
  {
    text: "The traditional garment \"sari\" is primarily associated with which country?",
    options: ["Thailand", "India", "Indonesia", "Vietnam"],
    correctAnswer: 1
  },
  {
    text: "What is the smallest prime number?",
    options: ["0", "1", "2", "3"],
    correctAnswer: 2
  },
  {
    text: "Which famous scientist formulated the laws of motion and universal gravitation?",
    options: ["Galileo Galilei", "Nikola Tesla", "Albert Einstein", "Isaac Newton"],
    correctAnswer: 3
  },
  {
    text: "The Great Barrier Reef is located off the coast of which country?",
    options: ["Brazil", "Mexico", "Indonesia", "Australia"],
    correctAnswer: 3
  },
  {
    text: "Which of these animals is NOT a mammal?",
    options: ["Dolphin", "Platypus", "Bat", "Penguin"],
    correctAnswer: 3
  },
  {
    text: "Who is credited with writing the first computer algorithm?",
    options: ["Alan Turing", "Charles Babbage", "Ada Lovelace", "Grace Hopper"],
    correctAnswer: 2
  },
  {
    text: "What is the capital city of Canada?",
    options: ["Toronto", "Vancouver", "Ottawa", "Montreal"],
    correctAnswer: 2
  },
  {
    text: "Which planet is known as the \"Red Planet\"?",
    options: ["Venus", "Mars", "Jupiter", "Mercury"],
    correctAnswer: 1
  },
  {
    text: "Who painted the ceiling of the Sistine Chapel?",
    options: ["Leonardo da Vinci", "Vincent van Gogh", "Michelangelo", "Raphael"],
    correctAnswer: 2
  },
  {
    text: "What is the hardest natural substance on Earth?",
    options: ["Gold", "Diamond", "Iron", "Quartz"],
    correctAnswer: 1
  },
  {
    text: "Which gas do plants absorb from the atmosphere for photosynthesis?",
    options: ["Oxygen", "Hydrogen", "Nitrogen", "Carbon dioxide"],
    correctAnswer: 3
  },
  {
    text: "Which Shakespeare play features the characters Rosencrantz and Guildenstern?",
    options: ["Macbeth", "Hamlet", "Othello", "King Lear"],
    correctAnswer: 1
  },
  {
    text: "In which year did World War II end?",
    options: ["1943", "1945", "1946", "1947"],
    correctAnswer: 1
  },
  {
    text: "Which language has the most native speakers in the world?",
    options: ["English", "Spanish", "Mandarin Chinese", "Hindi"],
    correctAnswer: 2
  },
  {
    text: "Which of the following elements has the chemical symbol 'K'?",
    options: ["Krypton", "Potassium", "Calcium", "Silver"],
    correctAnswer: 1
  },
  {
    text: "Who was the first woman to win a Nobel Prize?",
    options: ["Rosalind Franklin", "Marie Curie", "Ada Lovelace", "Jane Goodall"],
    correctAnswer: 1
  },
  {
    text: "Which continent is the Sahara Desert located on?",
    options: ["Asia", "South America", "Africa", "Australia"],
    correctAnswer: 2
  },
  {
    text: "What is the square root of 144?",
    options: ["10", "11", "12", "13"],
    correctAnswer: 2
  },
  {
    text: "Which novel begins with the line \"Call me Ishmael\"?",
    options: ["Moby-Dick", "The Great Gatsby", "War and Peace", "Crime and Punishment"],
    correctAnswer: 0
  },
  {
    text: "Which company developed the video game Fortnite?",
    options: ["Epic Games", "Activision", "Ubisoft", "EA Sports"],
    correctAnswer: 0
  },
  {
    text: "Which country has the most official languages?",
    options: ["India", "Switzerland", "South Africa", "Canada"],
    correctAnswer: 2
  },
  {
    text: "What is the most consumed manufactured drink in the world?",
    options: ["Coca-Cola", "Coffee", "Tea", "Beer"],
    correctAnswer: 2
  },
  {
    text: "Which artist is known for the famous painting \"The Starry Night\"?",
    options: ["Claude Monet", "Salvador Dalí", "Pablo Picasso", "Vincent van Gogh"],
    correctAnswer: 3
  },
  {
    text: "In which country would you find the ancient city of Petra?",
    options: ["Egypt", "Greece", "Jordan", "Turkey"],
    correctAnswer: 2
  },
  {
    text: "What is the chemical symbol for the element Tungsten?",
    options: ["T", "Ts", "W", "Tg"],
    correctAnswer: 2
  },
  {
    text: "Who wrote the dystopian novel \"1984\"?",
    options: ["Aldous Huxley", "George Orwell", "Ray Bradbury", "J.R.R. Tolkien"],
    correctAnswer: 1
  },
  {
    text: "Which of these is not one of the Seven Wonders of the Ancient World?",
    options: ["The Great Wall of China", "The Lighthouse of Alexandria", "The Colossus of Rhodes", "The Hanging Gardens of Babylon"],
    correctAnswer: 0
  },
  {
    text: "What is the main component of the sun?",
    options: ["Oxygen", "Hydrogen", "Helium", "Carbon"],
    correctAnswer: 1
  },
  {
    text: "Which film was the first to be released in the Marvel Cinematic Universe (MCU)?",
    options: ["The Incredible Hulk", "Thor", "Captain America: The First Avenger", "Iron Man"],
    correctAnswer: 3
  },
  {
    text: "In what year did the Titanic sink?",
    options: ["1905", "1912", "1915", "1920"],
    correctAnswer: 1
  },
  {
    text: "Which bone is the longest in the human body?",
    options: ["Humerus", "Tibia", "Femur", "Fibula"],
    correctAnswer: 2
  },
  {
    text: "\"The Godfather\" was directed by which famous director?",
    options: ["Martin Scorsese", "Steven Spielberg", "Alfred Hitchcock", "Francis Ford Coppola"],
    correctAnswer: 3
  },
  {
    text: "Which country is known as the \"Land of the Rising Sun\"?",
    options: ["China", "Japan", "South Korea", "Thailand"],
    correctAnswer: 1
  },
  {
    text: "What is the world's highest-grossing film of all time (unadjusted for inflation)?",
    options: ["Titanic", "Avengers: Endgame", "Avatar", "Star Wars: The Force Awakens"],
    correctAnswer: 2
  },
  {
    text: "Which of the following is not a primary color?",
    options: ["Red", "Yellow", "Green", "Blue"],
    correctAnswer: 2
  },
  {
    text: "Who was the first person to step on the moon?",
    options: ["Buzz Aldrin", "Michael Collins", "Yuri Gagarin", "Neil Armstrong"],
    correctAnswer: 3
  },
  {
    text: "What is the longest river in the world?",
    options: ["Amazon", "Nile", "Yangtze", "Mississippi"],
    correctAnswer: 1
  },
  {
    text: "Which element is used in pencil lead?",
    options: ["Carbon", "Silicon", "Graphite", "Phosphorus"],
    correctAnswer: 2
  },
  {
    text: "Who discovered penicillin?",
    options: ["Alexander Fleming", "Louis Pasteur", "Marie Curie", "Jonas Salk"],
    correctAnswer: 0
  },
  {
    text: "The capital city of South Korea is?",
    options: ["Tokyo", "Seoul", "Beijing", "Bangkok"],
    correctAnswer: 1
  },
  {
    text: "What is the largest mammal on Earth?",
    options: ["Elephant", "Hippopotamus", "Blue Whale", "Giraffe"],
    correctAnswer: 2
  },
  {
    text: "Which continent is home to the Amazon Rainforest?",
    options: ["Africa", "Asia", "South America", "Australia"],
    correctAnswer: 2
  },
  {
    text: "The currency of the United Kingdom is?",
    options: ["Euro", "Pound Sterling", "Dollar", "Franc"],
    correctAnswer: 1
  },
  {
    text: "What is the boiling point of water at standard atmospheric pressure?",
    options: ["90°C", "100°C", "110°C", "120°C"],
    correctAnswer: 1
  },
  {
    text: "Which of these is an example of a flightless bird?",
    options: ["Eagle", "Pigeon", "Kiwi", "Albatross"],
    correctAnswer: 2
  },
  {
    text: "Who is the author of \"Harry Potter\"?",
    options: ["J.R.R. Tolkien", "J.K. Rowling", "Stephen King", "George R.R. Martin"],
    correctAnswer: 1
  },
  {
    text: "What does the chemical formula H2O represent?",
    options: ["Hydrogen Peroxide", "Water", "Hydrochloric Acid", "Oxygen Gas"],
    correctAnswer: 1
  },
  {
    text: "Which city is famous for its Leaning Tower?",
    options: ["Rome", "Pisa", "Venice", "Florence"],
    correctAnswer: 1
  },
  {
    text: "The deepest part of the ocean is called?",
    options: ["Mariana Trench", "Pacific Rift", "Challenger Deep", "Atlantic Basin"],
    correctAnswer: 0
  },
  {
    text: "Which musical instrument has 88 keys?",
    options: ["Violin", "Guitar", "Piano", "Accordion"],
    correctAnswer: 2
  },
  {
    text: "In Greek mythology, who stole fire from the gods?",
    options: ["Hermes", "Hades", "Prometheus", "Apollo"],
    correctAnswer: 2
  },
  {
    text: "Which planet in our solar system is closest to the Sun?",
    options: ["Earth", "Saturn", "Jupiter", "Mercury"],
    correctAnswer: 3
  },
  {
    text: "Which author wrote \"To Kill a Mockingbird\"?",
    options: ["F. Scott Fitzgerald", "Harper Lee", "Jane Austen", "J.K. Rowling"],
    correctAnswer: 1
  },
  {
    text: "What is the chemical symbol for gold?",
    options: ["Ag", "Au", "Hg", "Pb"],
    correctAnswer: 1
  },
  {
    text: "Which artist painted the famous painting \"The Scream\"?",
    options: ["Leonardo da Vinci", "Vincent van Gogh", "Edvard Munch", "Pablo Picasso"],
    correctAnswer: 2
  },
  {
    text: "What is the largest living structure on Earth?",
    options: ["The Great Barrier Reef", "The Amazon Rainforest", "The Grand Canyon", "The Great Wall of China"],
    correctAnswer: 0
  },
  {
    text: "What is the term for the process by which water moves through a plant, from the roots to the leaves?",
    options: ["Respiration", "Photosynthesis", "Transpiration", "Evaporation"],
    correctAnswer: 2
  },
  {
    text: "Who is credited with the discovery of the theory of continental drift?",
    options: ["Alfred Wegener", "Charles Darwin", "Galileo Galilei", "Isaac Newton"],
    correctAnswer: 0
  },
  {
    text: "What is the name of the largest moon of Saturn?",
    options: ["Titan", "Enceladus", "Dione", "Rhea"],
    correctAnswer: 0
  },
  {
    text: "Who wrote the famous novel \"One Hundred Years of Solitude\"?",
    options: ["Gabriel Garcia Marquez", "Mario Vargas Llosa", "Isabel Allende", "Pablo Neruda"],
    correctAnswer: 0
  },
  {
    text: "What is the term for the study of the structure, behavior, and evolution of the universe?",
    options: ["Cosmology", "Astrology", "Astronomy", "Geology"],
    correctAnswer: 0
  },
  {
    text: "Which musician is known for his iconic guitar playing and hits like \"Purple Rain\"?",
    options: ["David Bowie", "Prince", "Elvis Presley", "Jimi Hendrix"],
    correctAnswer: 1
  },
  {
    text: "Who is the author of the famous novel \"The Handmaid's Tale\"?",
    options: ["Margaret Atwood", "George Orwell", "Aldous Huxley", "Ursula K. Le Guin"],
    correctAnswer: 0
  },
  {
    text: "What is the term for the process by which an organism's genetic information is altered using biotechnology?",
    options: ["Genetic engineering", "Gene therapy", "Cloning", "Mutation"],
    correctAnswer: 0
  },
  {
    text: "What color do you get when you mix red and yellow?",
    options: ["Purple", "Orange", "Green", "Brown"],
    correctAnswer: 1
  },
  {
    text: "Which animal is known for its black and white stripes?",
    options: ["Tiger", "Leopard", "Zebra", "Panda"],
    correctAnswer: 2
  },
  {
    text: "How many sides does a triangle have?",
    options: ["2", "3", "4", "5"],
    correctAnswer: 1
  },
  {
    text: "What do bees produce?",
    options: ["Milk", "Honey", "Butter", "Cheese"],
    correctAnswer: 1
  },
  {
    text: "Which season comes after winter?",
    options: ["Summer", "Autumn", "Spring", "Fall"],
    correctAnswer: 2
  },
  {
    text: "What is the currency of Japan?",
    options: ["Yuan", "Won", "Yen", "Rupee"],
    correctAnswer: 2
  },
  {
    text: "Which ocean is the largest in the world?",
    options: ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Pacific Ocean"],
    correctAnswer: 3
  },
  {
    text: "Who wrote the novel \"Pride and Prejudice\"?",
    options: ["Charlotte Brontë", "Jane Austen", "Emily Dickinson", "Virginia Woolf"],
    correctAnswer: 1
  },
  {
    text: "What is the most abundant gas in Earth's atmosphere?",
    options: ["Oxygen", "Carbon Dioxide", "Nitrogen", "Hydrogen"],
    correctAnswer: 2
  },
  {
    text: "In which city would you find the Colosseum?",
    options: ["Athens", "Rome", "Naples", "Florence"],
    correctAnswer: 1
  },
  {
    text: "What is the rarest blood type in the ABO system?",
    options: ["AB-", "O-", "B-", "A-"],
    correctAnswer: 0
  },
  {
    text: "Which composer wrote \"The Four Seasons\"?",
    options: ["Johann Sebastian Bach", "Wolfgang Amadeus Mozart", "Antonio Vivaldi", "Ludwig van Beethoven"],
    correctAnswer: 2
  },
  {
    text: "What is the term for a word that reads the same forwards and backwards?",
    options: ["Anagram", "Synonym", "Palindrome", "Homophone"],
    correctAnswer: 2
  },
  {
    text: "Which element has the atomic number 79?",
    options: ["Silver", "Platinum", "Gold", "Mercury"],
    correctAnswer: 2
  },
  {
    text: "In what year was the Berlin Wall torn down?",
    options: ["1987", "1989", "1991", "1993"],
    correctAnswer: 1
  },
  {
    text: "What is the primary source of energy for Earth's climate system?",
    options: ["Moon", "Sun", "Wind", "Oceans"],
    correctAnswer: 1
  },
  {
    text: "Which fruit is known for its spiky exterior and sweet, juicy flesh inside?",
    options: ["Mango", "Pineapple", "Durian", "Kiwi"],
    correctAnswer: 1
  },
  {
    text: "Who was the first president of the United States?",
    options: ["Abraham Lincoln", "Thomas Jefferson", "George Washington", "John Adams"],
    correctAnswer: 2
  },
  {
    text: "What is the name of the largest desert in Asia?",
    options: ["Sahara", "Gobi", "Kalahari", "Thar"],
    correctAnswer: 1
  },
  {
    text: "In which sport is the term \"hole-in-one\" used?",
    options: ["Tennis", "Golf", "Cricket", "Badminton"],
    correctAnswer: 1
  },
  {
    text: "Which gas, discovered on the sun before Earth, is the second most abundant element in the universe?",
    options: ["Oxygen", "Hydrogen", "Helium", "Nitrogen"],
    correctAnswer: 2
  },
  {
    text: "What is the name of the fictional wizarding school in the \"Harry Potter\" series?",
    options: ["Beauxbatons", "Durmstrang", "Hogwarts", "Ilvermorny"],
    correctAnswer: 2
  },
  {
    text: "Which country is famous for inventing the sauna?",
    options: ["Sweden", "Finland", "Norway", "Denmark"],
    correctAnswer: 1
  },
  {
    text: "What is the smallest country in the world by land area?",
    options: ["Monaco", "Vatican City", "San Marino", "Liechtenstein"],
    correctAnswer: 1
  },
  {
    text: "Which scientist developed the theory of relativity?",
    options: ["Stephen Hawking", "Niels Bohr", "Albert Einstein", "Max Planck"],
    correctAnswer: 2
  },
  {
    text: "In which organ of the human body does digestion primarily begin?",
    options: ["Stomach", "Mouth", "Small Intestine", "Liver"],
    correctAnswer: 1
  },
  {
    text: "Which famous landmark is located in Rio de Janeiro, Brazil?",
    options: ["Eiffel Tower", "Statue of Liberty", "Christ the Redeemer", "Big Ben"],
    correctAnswer: 2
  },
  {
    text: "What is the name of the process by which a caterpillar transforms into a butterfly?",
    options: ["Evolution", "Metamorphosis", "Hibernation", "Migration"],
    correctAnswer: 1
  },
  {
    text: "Which 20th-century artist is known for co-founding the Cubist movement?",
    options: ["Claude Monet", "Pablo Picasso", "Vincent van Gogh", "Andy Warhol"],
    correctAnswer: 1
  },
  {
    text: "What is the term for the imaginary line that divides the Earth into Northern and Southern Hemispheres?",
    options: ["Prime Meridian", "Tropic of Cancer", "Equator", "Arctic Circle"],
    correctAnswer: 2
  },
  {
    text: "Which continent is known as the birthplace of human civilization?",
    options: ["Asia", "Europe", "Africa", "South America"],
    correctAnswer: 2
  },
  {
    text: "Which language is primarily spoken in Brazil?",
    options: ["Spanish", "Portuguese", "French", "English"],
    correctAnswer: 1
  },
  {
    text: "How many continents are there on Earth?",
    options: ["5", "6", "7", "8"],
    correctAnswer: 2
  },
  {
    text: "What is the tallest mountain in the world?",
    options: ["K2", "Mount Kilimanjaro", "Mount Everest", "Mount Elbrus"],
    correctAnswer: 2
  },
  {
    text: "Which planet is famous for its rings?",
    options: ["Venus", "Neptune", "Saturn", "Mars"],
    correctAnswer: 2
  },
  {
    text: "How many degrees are in a right angle?",
    options: ["45°", "90°", "180°", "360°"],
    correctAnswer: 1
  },
  {
    text: "Which country is home to the city of Venice?",
    options: ["France", "Spain", "Greece", "Italy"],
    correctAnswer: 3
  },
  {
    text: "Which famous scientist developed the laws of electricity and magnetism?",
    options: ["Albert Einstein", "James Clerk Maxwell", "Isaac Newton", "Galileo Galilei"],
    correctAnswer: 1
  },
  {
    text: "Which metal is liquid at room temperature?",
    options: ["Mercury", "Iron", "Copper", "Aluminum"],
    correctAnswer: 0
  },
  {
    text: "Which part of the plant conducts photosynthesis?",
    options: ["Roots", "Stem", "Leaves", "Flowers"],
    correctAnswer: 2
  },
  {
    text: "Which organ pumps blood throughout the human body?",
    options: ["Brain", "Liver", "Heart", "Lung"],
    correctAnswer: 2
  },
  {
    text: "Which country is known for the Great Pyramids?",
    options: ["Mexico", "Peru", "Egypt", "India"],
    correctAnswer: 2
  },
  {
    text: "What is the national sport of Japan involving a wrestling match?",
    options: ["Judo", "Karate", "Sumo", "Taekwondo"],
    correctAnswer: 2
  },
  {
    text: "Which famous landmark stands in Paris, France?",
    options: ["Colosseum", "Eiffel Tower", "Big Ben", "Statue of Liberty"],
    correctAnswer: 1
  },
  {
    text: "What is the term for animals that eat only plants?",
    options: ["Carnivores", "Omnivores", "Herbivores", "Scavengers"],
    correctAnswer: 2
  }
];

// Prize structure for 15 questions
const prizeStructure = [
  "$100", "$200", "$300", "$500", "$1,000",
  "$2,000", "$4,000", "$8,000", "$16,000", "$32,000",
  "$64,000", "$125,000", "$250,000", "$500,000", "$1,000,000"
];

// Convert prize string to number for calculations
const prizeToNumber = (prizeString: string): number => {
  return parseInt(prizeString.replace(/[$,]/g, ''));
};

// Format number to currency string
const formatCurrency = (amount: number): string => {
  return `$${amount.toLocaleString()}`;
};

export function Millionaire() {
  const [gameQuestions, setGameQuestions] = useState<Question[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswerConfirmed, setIsAnswerConfirmed] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [wonAmount, setWonAmount] = useState("$0");
  const [totalWinnings, setTotalWinnings] = useState(0);
  const [timeLeft, setTimeLeft] = useState(45);
  const [lifelines, setLifelines] = useState<Lifeline[]>([
    { type: '50-50', used: false },
    { type: 'phone', used: false },
    { type: 'audience', used: false },
  ]);
  const [eliminatedOptions, setEliminatedOptions] = useState<number[]>([]);
  const [friendSuggestion, setFriendSuggestion] = useState<string | null>(null);
  const [audienceVotes, setAudienceVotes] = useState<number[] | null>(null);
  const [isMillionaire, setIsMillionaire] = useState(false);

  // Shuffle questions and assign prizes when game starts
  useEffect(() => {
    const shuffled = [...allQuestions].sort(() => Math.random() - 0.5);
    const selectedQuestions = shuffled.slice(0, 15).map((q, index) => ({
      level: index + 1,
      text: q.text,
      options: q.options,
      correctAnswer: q.correctAnswer,
      prize: prizeStructure[index]
    }));
    setGameQuestions(selectedQuestions);
  }, []);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (!gameOver && !isAnswerConfirmed && timeLeft > 0 && gameQuestions.length > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setGameOver(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [timeLeft, gameOver, isAnswerConfirmed, gameQuestions.length]);

  const use5050 = () => {
    if (!gameQuestions[currentQuestion]) return;
    const correctAnswer = gameQuestions[currentQuestion].correctAnswer;
    let available = [0, 1, 2, 3].filter(i => i !== correctAnswer);
    available = available.sort(() => Math.random() - 0.5).slice(0, 2);
    setEliminatedOptions(available);
    setLifelines(prev => prev.map(l => 
      l.type === '50-50' ? { ...l, used: true } : l
    ));
  };

  const usePhoneFriend = () => {
    if (!gameQuestions[currentQuestion]) return;
    const correctAnswer = gameQuestions[currentQuestion].correctAnswer;
    const isCorrect = Math.random() < 0.7;
    const suggestedAnswer = isCorrect ? correctAnswer : 
      Math.floor(Math.random() * 4);
    const option = gameQuestions[currentQuestion].options[suggestedAnswer];
    setFriendSuggestion(`I think the answer is ${option}`);
    setLifelines(prev => prev.map(l => 
      l.type === 'phone' ? { ...l, used: true } : l
    ));
  };

  const useAudience = () => {
    if (!gameQuestions[currentQuestion]) return;
    const correctAnswer = gameQuestions[currentQuestion].correctAnswer;
    const votes = Array(4).fill(0).map((_, i) => {
      if (i === correctAnswer) {
        return 40 + Math.floor(Math.random() * 30);
      }
      return Math.floor(Math.random() * 20);
    });
    const total = votes.reduce((a, b) => a + b, 0);
    const normalized = votes.map(v => Math.round((v / total) * 100));
    setAudienceVotes(normalized);
    setLifelines(prev => prev.map(l => 
      l.type === 'audience' ? { ...l, used: true } : l
    ));
  };

  const handleAnswerSelect = (index: number) => {
    if (isAnswerConfirmed || eliminatedOptions.includes(index)) return;
    setSelectedAnswer(index);
  };

  const handleAnswerConfirm = () => {
    if (selectedAnswer === null || isAnswerConfirmed) return;
    setIsAnswerConfirmed(true);

    if (selectedAnswer === gameQuestions[currentQuestion].correctAnswer) {
      const newPrize = gameQuestions[currentQuestion].prize;
      const prizeValue = prizeToNumber(newPrize);
      
      // Add current prize to total winnings (accumulate)
      const newTotalWinnings = totalWinnings + prizeValue;
      setTotalWinnings(newTotalWinnings);
      setWonAmount(formatCurrency(newTotalWinnings));
      
      if (currentQuestion === gameQuestions.length - 1) {
        setGameOver(true);
        setIsMillionaire(true);
      } else {
        setTimeout(() => {
          setCurrentQuestion(prev => prev + 1);
          setSelectedAnswer(null);
          setIsAnswerConfirmed(false);
          setTimeLeft(45);
          setEliminatedOptions([]);
          setFriendSuggestion(null);
          setAudienceVotes(null);
        }, 2000);
      }
    } else {
      setGameOver(true);
    }
  };

  const restartGame = () => {
    // Shuffle questions again for new game
    const shuffled = [...allQuestions].sort(() => Math.random() - 0.5);
    const selectedQuestions = shuffled.slice(0, 15).map((q, index) => ({
      level: index + 1,
      text: q.text,
      options: q.options,
      correctAnswer: q.correctAnswer,
      prize: prizeStructure[index]
    }));
    setGameQuestions(selectedQuestions);
    
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setIsAnswerConfirmed(false);
    setGameOver(false);
    setWonAmount("$0");
    setTotalWinnings(0);
    setTimeLeft(45);
    setLifelines([
      { type: '50-50', used: false },
      { type: 'phone', used: false },
      { type: 'audience', used: false },
    ]);
    setEliminatedOptions([]);
    setFriendSuggestion(null);
    setAudienceVotes(null);
    setIsMillionaire(false);
  };

  const getOptionClassName = (index: number) => {
    let baseClass = "w-full p-3 sm:p-4 rounded-lg text-left transition-colors flex items-center gap-2 sm:gap-3 text-sm sm:text-base";
    
    if (eliminatedOptions.includes(index)) {
      return `${baseClass} opacity-25 cursor-not-allowed`;
    }

    if (!isAnswerConfirmed) {
      if (selectedAnswer === index) {
        return `${baseClass} bg-yellow-500 text-white`;
      }
      return `${baseClass} bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600`;
    }

    if (index === gameQuestions[currentQuestion]?.correctAnswer) {
      return `${baseClass} bg-green-500 text-white`;
    }
    if (selectedAnswer === index && selectedAnswer !== gameQuestions[currentQuestion]?.correctAnswer) {
      return `${baseClass} bg-red-500 text-white`;
    }
    return `${baseClass} bg-gray-200 dark:bg-gray-700`;
  };

  if (!gameQuestions.length) return null;

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] bg-gray-50 dark:bg-gray-800 rounded-xl shadow-lg p-3 sm:p-6">
      <div className="flex items-center justify-between mb-3 sm:mb-6">
        <div className="flex items-center gap-2">
          <button
            onClick={() => window.history.back()}
            className="p-1.5 sm:p-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
          >
            <ArrowLeft size={18} className="sm:w-5 sm:h-5" />
          </button>
          <h2 className="text-base sm:text-2xl font-bold text-gray-900 dark:text-white">Who Wants to Be a Millionaire?</h2>
        </div>
        
        {/* Enhanced Prize Display */}
        <div className="flex flex-col items-end gap-1">
          <div className="flex items-center gap-1 sm:gap-2">
            <Trophy className="text-yellow-500 w-4 h-4 sm:w-5 sm:h-5" />
            <span className="text-xs sm:text-lg font-bold text-yellow-600 dark:text-yellow-400">
              Total: {wonAmount}
            </span>
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            <Target className="text-green-600 w-3 h-3 sm:w-4 sm:h-4" />
            <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
              Playing for: {gameQuestions[currentQuestion]?.prize}
            </span>
          </div>
        </div>
      </div>

      {/* Enhanced Question Progress and Prize Display */}
      <div className="mb-3 sm:mb-4 bg-white dark:bg-gray-700 rounded-lg p-3 sm:p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm sm:text-base font-medium text-gray-700 dark:text-gray-300">
            Question {currentQuestion + 1} of 15
          </span>
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="text-right">
              <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Current Prize</div>
              <div className="text-sm sm:text-lg font-bold text-green-600">
                {gameQuestions[currentQuestion]?.prize}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Total Won</div>
              <div className="text-sm sm:text-lg font-bold text-yellow-600">
                {wonAmount}
              </div>
            </div>
          </div>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
          <div 
            className="bg-green-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentQuestion + 1) / 15) * 100}%` }}
          />
        </div>
      </div>

      <div className="mb-3 sm:mb-4">
        <div className="w-full h-3 sm:h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <div 
            className="h-full bg-green-600 transition-all duration-1000"
            style={{ width: `${(timeLeft / 45) * 100}%` }}
          />
        </div>
        <p className="text-center mt-1 sm:mt-2 text-sm sm:text-base text-gray-600 dark:text-gray-400">
          Time remaining: {timeLeft}s
        </p>
      </div>

      {gameOver ? (
        <div className="flex-1 flex flex-col items-center justify-center p-4">
          <div className="text-center max-w-md w-full">
            <h3 className="text-xl sm:text-3xl font-bold mb-4 text-gray-900 dark:text-white">
              {isMillionaire ? "🏆 Congratulations!" : "Game Over!"}
            </h3>
            <div className="mb-6 space-y-2">
              <p className="text-base sm:text-xl text-gray-700 dark:text-gray-300">
                {isMillionaire 
                  ? "You're a millionaire! You've won $1,000,000!" 
                  : `Final Answer Value: ${gameQuestions[currentQuestion]?.prize || '$0'}`}
              </p>
              <div className="bg-gradient-to-r from-yellow-100 to-green-100 dark:from-yellow-900/20 dark:to-green-900/20 rounded-lg p-4">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Trophy className="w-6 h-6 text-yellow-600" />
                  <span className="text-lg font-bold text-gray-900 dark:text-white">Total Winnings</span>
                </div>
                <div className="text-2xl sm:text-3xl font-bold text-green-600 dark:text-green-400">
                  {wonAmount}
                </div>
                {totalWinnings > 0 && (
                  <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    ({totalWinnings.toLocaleString()} dollars)
                  </div>
                )}
              </div>
            </div>
            <button
              onClick={restartGame}
              className="w-full px-4 sm:px-6 py-2.5 sm:py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-base sm:text-lg"
            >
              Play Again
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col flex-1 min-h-0">
          <div className="flex justify-center gap-2 sm:gap-4 mb-4 sm:mb-6">
            <button
              onClick={use5050}
              disabled={lifelines[0].used}
              className={`p-2 sm:p-3 rounded-lg ${
                lifelines[0].used 
                  ? 'bg-gray-300 dark:bg-gray-700 cursor-not-allowed opacity-50'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
              title="50:50"
            >
              <SplitSquareHorizontal size={20} className="sm:w-6 sm:h-6" />
            </button>
            <button
              onClick={usePhoneFriend}
              disabled={lifelines[1].used}
              className={`p-2 sm:p-3 rounded-lg ${
                lifelines[1].used
                  ? 'bg-gray-300 dark:bg-gray-700 cursor-not-allowed opacity-50'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
              title="Phone a Friend"
            >
              <Phone size={20} className="sm:w-6 sm:h-6" />
            </button>
            <button
              onClick={useAudience}
              disabled={lifelines[2].used}
              className={`p-2 sm:p-3 rounded-lg ${
                lifelines[2].used
                  ? 'bg-gray-300 dark:bg-gray-700 cursor-not-allowed opacity-50'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
              title="Ask the Audience"
            >
              <Users size={20} className="sm:w-6 sm:h-6" />
            </button>
          </div>

          <div className="mb-4 sm:mb-6">
            <div className="flex items-center gap-2 mb-2">
              <HelpCircle className="text-yellow-500 w-4 h-4 sm:w-5 sm:h-5" />
              <span className="text-sm sm:text-lg font-semibold text-gray-700 dark:text-gray-300">
                Question {currentQuestion + 1} for {gameQuestions[currentQuestion]?.prize}
              </span>
            </div>
            <p className="text-base sm:text-xl font-bold text-gray-900 dark:text-white px-2">
              {gameQuestions[currentQuestion]?.text}
            </p>
          </div>

          {(friendSuggestion || audienceVotes) && (
            <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-white dark:bg-gray-700 rounded-lg text-sm sm:text-base">
              {friendSuggestion && (
                <p className="text-gray-700 dark:text-gray-300">
                  Your friend says: "{friendSuggestion}"
                </p>
              )}
              {audienceVotes && (
                <div className="space-y-2">
                  <p className="text-gray-700 dark:text-gray-300 mb-2">Audience Results:</p>
                  {audienceVotes.map((vote, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <span className="w-16 sm:w-20 text-gray-700 dark:text-gray-300">
                        Option {String.fromCharCode(65 + index)}:
                      </span>
                      <div className="flex-1 h-3 sm:h-4 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-600"
                          style={{ width: `${vote}%` }}
                        />
                      </div>
                      <span className="w-10 sm:w-12 text-right text-gray-700 dark:text-gray-300">
                        {vote}%
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex-1 min-h-0 overflow-y-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4 mb-4 sm:mb-6">
              {gameQuestions[currentQuestion]?.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(index)}
                  disabled={isAnswerConfirmed || eliminatedOptions.includes(index)}
                  className={getOptionClassName(index)}
                >
                  <span className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center text-sm">
                    {String.fromCharCode(65 + index)}
                  </span>
                  <span className="flex-1 text-sm sm:text-base">{option}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="sticky bottom-0 left-0 right-0 pt-2 sm:pt-4 bg-gray-50 dark:bg-gray-800">
            <button
              onClick={handleAnswerConfirm}
              disabled={selectedAnswer === null || isAnswerConfirmed}
              className="w-full px-4 sm:px-6 py-2.5 sm:py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-base sm:text-lg"
            >
              Final Answer
            </button>
          </div>
        </div>
      )}
    </div>
  );
}