export type AvatarCategory = "All" | "Animals" | "Food & Fun" | "Cartoons" | "Material";

export interface ProfileAvatarPreset {
  id: string;
  label: string;
  category: Exclude<AvatarCategory, "All">;
  src: string;
}

export const AVATAR_CATEGORIES: readonly AvatarCategory[] = ["All", "Animals", "Food & Fun", "Cartoons", "Material"];

export const PROFILE_AVATARS: readonly ProfileAvatarPreset[] = [
  {
    "id": "cat-cool",
    "label": "Cool Cat",
    "category": "Animals",
    "src": "/avatars/cat-cool.svg"
  },
  {
    "id": "panda-sleepy",
    "label": "Sleepy Panda",
    "category": "Animals",
    "src": "/avatars/panda-sleepy.svg"
  },
  {
    "id": "owl-nerd",
    "label": "Nerdy Owl",
    "category": "Animals",
    "src": "/avatars/owl-nerd.svg"
  },
  {
    "id": "frog-dj",
    "label": "DJ Frog",
    "category": "Animals",
    "src": "/avatars/frog-dj.svg"
  },
  {
    "id": "shiba-astro",
    "label": "Astro Doge",
    "category": "Animals",
    "src": "/avatars/shiba-astro.svg"
  },
  {
    "id": "penguin-boss",
    "label": "Boss Penguin",
    "category": "Animals",
    "src": "/avatars/penguin-boss.svg"
  },
  {
    "id": "fox-cozy",
    "label": "Cozy Fox",
    "category": "Animals",
    "src": "/avatars/fox-cozy.svg"
  },
  {
    "id": "koala-chill",
    "label": "Chill Koala",
    "category": "Animals",
    "src": "/avatars/koala-chill.svg"
  },
  {
    "id": "duck-king",
    "label": "King Duck",
    "category": "Animals",
    "src": "/avatars/duck-king.svg"
  },
  {
    "id": "raccoon-spy",
    "label": "Spy Raccoon",
    "category": "Animals",
    "src": "/avatars/raccoon-spy.svg"
  },
  {
    "id": "bear-ninja",
    "label": "Ninja Bear",
    "category": "Animals",
    "src": "/avatars/bear-ninja.svg"
  },
  {
    "id": "octo-posh",
    "label": "Posh Octo",
    "category": "Animals",
    "src": "/avatars/octo-posh.svg"
  },
  {
    "id": "pizza-shades",
    "label": "Cool Pizza",
    "category": "Food & Fun",
    "src": "/avatars/pizza-shades.svg"
  },
  {
    "id": "avocado-pal",
    "label": "Happy Avo",
    "category": "Food & Fun",
    "src": "/avatars/avocado-pal.svg"
  },
  {
    "id": "coffee-buddy",
    "label": "Chai Mug",
    "category": "Food & Fun",
    "src": "/avatars/coffee-buddy.svg"
  },
  {
    "id": "cactus-grumpy",
    "label": "Grump Cactus",
    "category": "Food & Fun",
    "src": "/avatars/cactus-grumpy.svg"
  },
  {
    "id": "taco-happy",
    "label": "Taco Boss",
    "category": "Food & Fun",
    "src": "/avatars/taco-happy.svg"
  },
  {
    "id": "cloud-blush",
    "label": "Fluffy Cloud",
    "category": "Cartoons",
    "src": "/avatars/cloud-blush.svg"
  },
  {
    "id": "robot-retro",
    "label": "Retro Bot",
    "category": "Cartoons",
    "src": "/avatars/robot-retro.svg"
  },
  {
    "id": "ghost-boo",
    "label": "Happy Boo",
    "category": "Cartoons",
    "src": "/avatars/ghost-boo.svg"
  },
  {
    "id": "alien-vibey",
    "label": "Vibe Alien",
    "category": "Cartoons",
    "src": "/avatars/alien-vibey.svg"
  },
  {
    "id": "sloth-zen",
    "label": "Zen Sloth",
    "category": "Animals",
    "src": "/avatars/sloth-zen.svg"
  },
  {
    "id": "material-prism",
    "label": "Holo Prism",
    "category": "Material",
    "src": "/avatars/material-prism.svg"
  },
  {
    "id": "material-orb",
    "label": "Sunset Orb",
    "category": "Material",
    "src": "/avatars/material-orb.svg"
  },
  {
    "id": "bunny-happy",
    "label": "Happy Bunny",
    "category": "Animals",
    "src": "/avatars/bunny-happy.svg"
  },
  {
    "id": "tiger-cool",
    "label": "Cool Tiger",
    "category": "Animals",
    "src": "/avatars/tiger-cool.svg"
  },
  {
    "id": "monkey-cheeky",
    "label": "Cheeky Ape",
    "category": "Animals",
    "src": "/avatars/monkey-cheeky.svg"
  },
  {
    "id": "elephant-cute",
    "label": "Baby Jumbo",
    "category": "Animals",
    "src": "/avatars/elephant-cute.svg"
  },
  {
    "id": "hamster-snack",
    "label": "Snack Hammy",
    "category": "Animals",
    "src": "/avatars/hamster-snack.svg"
  },
  {
    "id": "frog-tea",
    "label": "Tea Frog",
    "category": "Animals",
    "src": "/avatars/frog-tea.svg"
  },
  {
    "id": "donut-sprinkle",
    "label": "Glaze Donut",
    "category": "Food & Fun",
    "src": "/avatars/donut-sprinkle.svg"
  },
  {
    "id": "boba-cup",
    "label": "Boba Buddy",
    "category": "Food & Fun",
    "src": "/avatars/boba-cup.svg"
  },
  {
    "id": "burger-king",
    "label": "Happy Burger",
    "category": "Food & Fun",
    "src": "/avatars/burger-king.svg"
  },
  {
    "id": "sushi-smile",
    "label": "Sushi Roll",
    "category": "Food & Fun",
    "src": "/avatars/sushi-smile.svg"
  },
  {
    "id": "ramen-bowl",
    "label": "Hot Ramen",
    "category": "Food & Fun",
    "src": "/avatars/ramen-bowl.svg"
  },
  {
    "id": "mango-sunny",
    "label": "Sunny Mango",
    "category": "Food & Fun",
    "src": "/avatars/mango-sunny.svg"
  },
  {
    "id": "icecream-chill",
    "label": "Chill Scoop",
    "category": "Food & Fun",
    "src": "/avatars/icecream-chill.svg"
  },
  {
    "id": "ninja-shadow",
    "label": "Shadow Ninja",
    "category": "Cartoons",
    "src": "/avatars/ninja-shadow.svg"
  },
  {
    "id": "wizard-star",
    "label": "Star Wizard",
    "category": "Cartoons",
    "src": "/avatars/wizard-star.svg"
  },
  {
    "id": "pirate-grin",
    "label": "Captain Grin",
    "category": "Cartoons",
    "src": "/avatars/pirate-grin.svg"
  },
  {
    "id": "dino-tiny",
    "label": "Tiny Dino",
    "category": "Cartoons",
    "src": "/avatars/dino-tiny.svg"
  },
  {
    "id": "astro-helmet",
    "label": "Space Kid",
    "category": "Cartoons",
    "src": "/avatars/astro-helmet.svg"
  },
  {
    "id": "sun-shades",
    "label": "Cool Sun",
    "category": "Cartoons",
    "src": "/avatars/sun-shades.svg"
  },
  {
    "id": "material-cube",
    "label": "Neon Cube",
    "category": "Material",
    "src": "/avatars/material-cube.svg"
  },
  {
    "id": "material-wave",
    "label": "Ocean Wave",
    "category": "Material",
    "src": "/avatars/material-wave.svg"
  },
  {
    "id": "material-gem",
    "label": "Ruby Gem",
    "category": "Material",
    "src": "/avatars/material-gem.svg"
  },
  {
    "id": "material-ring",
    "label": "Gold Halo",
    "category": "Material",
    "src": "/avatars/material-ring.svg"
  },
  {
    "id": "material-blob",
    "label": "Mint Blob",
    "category": "Material",
    "src": "/avatars/material-blob.svg"
  }
];
