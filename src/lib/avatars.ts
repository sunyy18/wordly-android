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
  }
];
