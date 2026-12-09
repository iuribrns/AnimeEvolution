export const fighters = [
  {
    id: 'kaien', name: 'Kaien', title: 'Punho do Vórtice', role: 'Ofensivo', element: 'Vento',
    color: '#69fac4', icon: 'wind', power: 88, speed: 83, guard: 63,
    skill: 'Ruptura do Vórtice', style: 'beam',
    forms: ['Forma base', 'Vento Ascendente', 'Tempestade Astral'],
    colors: ['#69fac4', '#68e6ff', '#f6f891'],
    bio: 'Pressiona o rival com rajadas sucessivas e transforma o impulso da luta em poder.',
  },
  {
    id: 'reika', name: 'Reika', title: 'Lâmina do Eclipse', role: 'Veloz', element: 'Raio',
    color: '#b893ff', icon: 'bolt', power: 78, speed: 97, guard: 58,
    skill: 'Corte do Eclipse', style: 'slash',
    forms: ['Forma base', 'Relâmpago Violeta', 'Eclipse Total'],
    colors: ['#b893ff', '#ff8ee9', '#b5b5ff'],
    bio: 'Esquiva com frequência e usa a velocidade para encadear ataques.',
  },
  {
    id: 'akari', name: 'Akari', title: 'Coração de Brasa', role: 'Ofensivo', element: 'Fogo',
    color: '#ff8264', icon: 'flame', power: 98, speed: 74, guard: 57,
    skill: 'Estrela de Cinzas', style: 'burst',
    forms: ['Forma base', 'Brasa Viva', 'Fênix Solar'],
    colors: ['#ff8264', '#ffc06b', '#fff2a0'],
    bio: 'Troca defesa por golpes mais fortes. Seu especial explode no ponto de impacto.',
  },
  {
    id: 'shiro', name: 'Shiro', title: 'Guardião Boreal', role: 'Defensivo', element: 'Gelo',
    color: '#79ccff', icon: 'snow', power: 70, speed: 65, guard: 98,
    skill: 'Prisma Boreal', style: 'beam',
    forms: ['Forma base', 'Armadura Glacial', 'Zero Absoluto'],
    colors: ['#79ccff', '#9df4ff', '#e6f8ff'],
    bio: 'Reduz o dano recebido com defesas firmes e cresce em batalhas longas.',
  },
  {
    id: 'hana', name: 'Hana', title: 'Arauto da Aurora', role: 'Equilibrado', element: 'Luz',
    color: '#ffd375', icon: 'sun', power: 82, speed: 75, guard: 80,
    skill: 'Alvorada Radiante', style: 'burst',
    forms: ['Forma base', 'Halo Dourado', 'Aurora Suprema'],
    colors: ['#ffd375', '#f7eea6', '#ffe8f8'],
    bio: 'Equilibra defesa e ataque. Sua luz se espalha em um especial de grande alcance.',
  },
  {
    id: 'ren', name: 'Ren', title: 'Eco do Abismo', role: 'Veloz', element: 'Sombra',
    color: '#f085b8', icon: 'moon', power: 80, speed: 89, guard: 68,
    skill: 'Eco Espectral', style: 'slash',
    forms: ['Forma base', 'Véu Sombrio', 'Abismo Carmesim'],
    colors: ['#f085b8', '#c391ff', '#ffaccf'],
    bio: 'Alterna esquivas e investidas rápidas para virar duelos apertados.',
  },
];

export const arenas = [
  { id: 'rift', name: 'Fenda Astral', icon: 'diamond' },
  { id: 'ember', name: 'Forja Solar', icon: 'flame' },
  { id: 'night', name: 'Santuário Lunar', icon: 'moon' },
];

export const evolutionThresholds = [0, 34, 77];
export const portrait = (fighter, level = 0) => `assets/${fighter.id}${level === 2 ? "-awakened" : ""}.webp`;
