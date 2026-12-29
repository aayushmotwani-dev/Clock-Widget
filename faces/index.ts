import type { FC } from 'react';
import type { FaceProps } from './kit';
import { Chronograph, Diver, Jali, Nebula, Samay, Swiss, Washi, Yantra } from './analog';
import { Binary, Cupertino, Dots, FieldUnit, Flip, Mission, Nixie, Redmond, Reel } from './digital';
import { Beijing, Jaipur, Kyoto, Station, Words } from './cultural';
import { Reader } from './reader';

export interface Face {
  id: string;
  name: string;
  category: 'Table Top' | 'Watches' | 'Instruments' | 'Modern Digital' | 'India' | 'Cultural' | 'Experimental';
  description: string;
  hint?: string; // what you can press on the clock itself
  View: FC<FaceProps>;
  ratio: number; // width / height
  watch?: boolean; // the strap fades out at the edges
  accent: [light: string, dark: string];
  backdrop: [light: string, dark: string];
  deep?: boolean; // the backdrop is dark in light mode too, so the text on it has to be white
}

const studio = (light: string, edge: string, dark: string, deep: string): [string, string] =>
  [`radial-gradient(110% 90% at 34% 12%, ${light}, ${edge})`, `radial-gradient(110% 90% at 34% 12%, ${dark}, ${deep})`];

export const FACES: Face[] = [
  { id: 'swiss', name: 'Swiss Analog', category: 'Table Top', View: Swiss, ratio: 1, accent: ['#e8a800', '#f5b700'],
    description: 'Precision engineering inspired by high-end minimalist desk clocks.', hint: 'The yellow button opens the alarms, the yellow hand points to the next one.', backdrop: studio('#efeeea', '#cfcdc6', '#2b2c2e', '#0d0d0e') },
  { id: 'flip', name: 'Retro Flip', category: 'Table Top', View: Flip, ratio: 380 / 212.8, accent: ['#e4572e', '#ff6b3d'],
    description: 'Classic mechanical split-flap display from the 70s.', hint: 'Turn the wheel on the right to flip the cards.', backdrop: studio('#e6c08a', '#c8843f', '#4a2a18', '#140b07') },
  { id: 'nixie', name: 'Nixie Tube', category: 'Table Top', View: Nixie, ratio: 2, accent: ['#ff8a3c', '#ff8a3c'], deep: true,
    description: 'Glowing cold cathode neon tubes for a cyberpunk industrial feel.', hint: 'The two brass buttons change the hours and the seconds.', backdrop: studio('#6d625a', '#2f2823', '#2a1a14', '#080506') },

  { id: 'diver', name: 'Diver', category: 'Watches', View: Diver, ratio: 1, watch: true, accent: ['#ff6a1a', '#ff6a1a'],
    description: 'A steel tool watch with a turned bezel and luminous markers.', hint: 'Turn the bezel to mark a time and the crown to wind the hands.', backdrop: studio('#dfe7ec', '#aebecb', '#22343c', '#080e11') },
  { id: 'chrono', name: 'Chronograph', category: 'Watches', View: Chronograph, ratio: 1, watch: true, accent: ['#d5281e', '#ff4a36'],
    description: 'Three registers and a tachymeter, like the watches that timed races and flew to the Moon.', hint: 'Press the two pushers on the case to run and reset the stopwatch, or turn the crown.', backdrop: studio('#eceae5', '#c4bfb6', '#303236', '#0c0d0e') },
  { id: 'galaxy', name: 'Nebula Elite', category: 'Watches', View: Nebula, ratio: 1, watch: true, accent: ['#3b5bdb', '#f0b98c'],
    description: 'Haute horlogerie inspired by the cosmos, featuring micro-star indices.', hint: 'The window at six shows the real phase of the moon. Turn it to see other days.', backdrop: studio('#e3e6ee', '#aab2c6', '#1d2748', '#060914') },

  { id: 'unit', name: 'Field Unit', category: 'Instruments', View: FieldUnit, ratio: 360 / 244.8, accent: ['#ff5a1f', '#ff5a1f'],
    description: 'A pocket instrument with knobs that keep time.', hint: 'All keys and knobs work.', backdrop: studio('#eeedea', '#d3d1cb', '#333436', '#101011') },
  { id: 'reel', name: 'Tape Reel', category: 'Instruments', View: Reel, ratio: 1, accent: ['#ff5a1f', '#ff5a1f'],
    description: 'A machined disc that makes one turn a minute.', hint: 'The orange button starts, stops and clears a stopwatch. The disc turns by hand.', backdrop: studio('#ecebe8', '#c9c7c1', '#2c2c2e', '#0b0b0c') },
  { id: 'reader', name: 'Archive Reader', category: 'Instruments', View: Reader, ratio: 370 / 229.4, accent: ['#ffb066', '#ffb066'],
    description: 'Lens, film and lamp from a future that went back to analogue.', hint: 'The switches and the orange button work, and the lens winds through the day.', backdrop: studio('#d9d5c8', '#a7a596', '#8f4413', '#1a0d08') },

  { id: 'apple', name: 'Cupertino', category: 'Modern Digital', View: Cupertino, ratio: 400 / 225, accent: ['#ffffff', '#ffffff'], deep: true,
    description: 'Clean, glassmorphic design inspired by modern OS aesthetics.',
    backdrop: ['radial-gradient(70% 90% at 82% 12%, #ad4d2d, transparent), radial-gradient(80% 90% at 12% 88%, #2f52a4, transparent), linear-gradient(150deg, #2d6cb0, #a8456a)', 'radial-gradient(70% 90% at 84% 8%, #b5475a, transparent), radial-gradient(80% 90% at 8% 92%, #123a7a, transparent), linear-gradient(150deg, #101a3c, #431a45)'] },
  { id: 'microsoft', name: 'Redmond', category: 'Modern Digital', View: Redmond, ratio: 420 / 250, accent: ['#0067c0', '#0a6fc9'],
    description: 'Productivity focused, high contrast, acrylic material.', hint: 'Press the tiles to change them.', backdrop: ['linear-gradient(160deg, #dfe9f3, #b9cde0)', 'linear-gradient(160deg, #14202f, #0a0f17)'] },
  { id: 'nasa', name: 'Mission HUD', category: 'Modern Digital', View: Mission, ratio: 480 / 300, accent: ['#d8431f', '#ff6a3d'],
    description: 'Local time and UTC above a live map of day and night on Earth.', backdrop: ['linear-gradient(180deg, #f1f2f2, #dadfe1)', 'linear-gradient(180deg, #0d1317, #05080a)'] },
  { id: 'dots', name: 'Dot Matrix', category: 'Modern Digital', View: Dots, ratio: 64 / 35, accent: ['#d71921', '#ff2d34'],
    description: 'Black, white and one red dot for the second.', backdrop: ['linear-gradient(180deg, #f3f3f1, #e3e3e0)', 'linear-gradient(180deg, #0c0c0c, #000)'] },

  { id: 'nagari', name: 'Samay', category: 'India', View: Samay, ratio: 1, watch: true, accent: ['#c62f1d', '#ff9a3d'],
    description: 'Devanagari numerals on a hand-wound dress watch. Samay means time.', hint: 'Turn the crown to wind the hands.', backdrop: studio('#efe2c9', '#cfa978', '#17403f', '#061413') },
  { id: 'yantra', name: 'Yantra', category: 'India', View: Yantra, ratio: 1, accent: ['#b07a2a', '#e0ab57'],
    description: 'Time in ghati, 60 to a day, on a dial after the Jantar Mantar in Jaipur.', backdrop: studio('#f3dcc0', '#d69e74', '#1b2646', '#070a16') },
  { id: 'india', name: 'Jaipur', category: 'India', View: Jaipur, ratio: 360 / 259.2, accent: ['#b8402a', '#f0a95c'],
    description: 'Warm colors, ornamental details, and mandala influences.', hint: 'The sky in the window follows your time of day.', backdrop: studio('#f4d9c8', '#d98f78', '#4a1a22', '#14070b') },
  { id: 'jali', name: 'Royal Jali', category: 'India', View: Jali, ratio: 1, accent: ['#a33a1c', '#ffd27d'],
    description: 'Shadow play dial inspired by intricate stone lattice work.', hint: 'The light behind the stone moves with the hour.', backdrop: studio('#ede6da', '#bfae98', '#3b1712', '#100605') },
  { id: 'station', name: 'Station Board', category: 'India', View: Station, ratio: 370 / 229.4, accent: ['#c62f1d', '#c62f1d'],
    description: 'The yellow platform sign of an Indian railway station.', backdrop: ['linear-gradient(180deg, #a9d0dc, #e9e3cd 78%, #cbbd9f 78.2%, #b0a081)', 'linear-gradient(180deg, #0d1a2b, #33404f 78%, #1c1a18 78.2%, #0c0b0a)'] },

  { id: 'washi', name: 'Washi & Lacquer', category: 'Cultural', View: Washi, ratio: 1, accent: ['#b3261a', '#ffd98c'],
    description: 'Deep urushi lacquer with gold flakes and textured paper.', backdrop: studio('#ece6d8', '#c6baa2', '#2b1614', '#0b0505') },
  { id: 'japan', name: 'Kyoto', category: 'Cultural', View: Kyoto, ratio: 380 / 300, accent: ['#e0573e', '#a5251b'],
    description: 'Minimalist Zen aesthetic with vertical typography elements.', backdrop: studio('#f6f1e6', '#e2d8c4', '#26231f', '#0f0e0c') },
  { id: 'china', name: 'Beijing', category: 'Cultural', View: Beijing, ratio: 1, accent: ['#c3221d', '#ffd27d'],
    description: 'Bold red and gold colors symbolizing luck and prosperity.', hint: 'The ring shows the twelve double hours of old China.', backdrop: studio('#f5e5cb', '#dcb27c', '#4c0f12', '#150405') },

  { id: 'word', name: 'Word Clock', category: 'Experimental', View: Words, ratio: 1.6, accent: ['#b4532a', '#f0a070'],
    description: 'Typographic representation of time for the literary mind.', backdrop: ['linear-gradient(180deg, #faf6ee, #f1ebdd)', 'linear-gradient(180deg, #191816, #100f0e)'] },
  { id: 'binary', name: 'Binary Matrix', category: 'Experimental', View: Binary, ratio: 360 / 216, accent: ['#ff5a1f', '#45e08a'],
    description: 'Read time in the language of computers. BCD format.', hint: 'Add up the lit numbers in each column. The two keys change the hours and the seconds.', backdrop: studio('#e9ebe9', '#c3c8c4', '#20302a', '#070b09') },
];
