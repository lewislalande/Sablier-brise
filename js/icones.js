// Pictogrammes dessinés pour le jeu, en traits sur une grille de 32.
export const I={
 bond:'M5 25Q12 3 24 17M24 17l-8-1M24 17l1-8M17 27h12M20 23l3 4 4-4',courroux:'M25 5L11 19M8 16l8 8M10 22l-5 5M27 14Q26 26 14 28',cri:'M12 13h8l2 6H10ZM8 24h16M4 9Q1 16 4 23M28 9q3 7 0 14',
 forge:'M16 7q5 5 2 9 4 0 4-4 4 8-2 12a7 7 0 0 1-9-1q-4-5 1-10 1 3 3 3 2-4 1-9M5 27h22',lame:'M4 28L22 10M22 10l6-6-2 8ZM9 17l6 6M20 24h7M24 19h5',patiente:'M5 27L25 7M25 7h-8M25 7v8M5 27v-5M5 27h5M10 22v-5M10 22h5',
 souffle:'M4 28L16 5M16 5l-5 3M16 5l1 6M8 28L25 11M25 11h-6M25 11v6M12 29l16-6M28 23l-5-2M28 23l-2 4',entrave:'M16 4v14M12 14l4 5 4-5M5 23q11-7 22 0-11 8-22 0ZM11 23h10',
 oeil:'M3 16Q16 3 29 16 16 29 3 16ZM16 11a5 5 0 1 0 .1 0ZM16 2v3M16 27v3',comete:'M12 20a6 6 0 1 0 .1 0ZM17 20L28 4M12 18L20 4M20 24l9-10',
 prisme:'M16 4L28 26H4ZM16 4v22M16 14l12 12',loupe:'M13 5a8 8 0 1 0 .1 0ZM19 19l9 9M10 13h6M13 10v6',sablier:'M8 4h16M8 28h16M10 4q0 8 6 12-6 4-6 12M22 4q0 8-6 12 6 4 6 12M13 25h6',
 ressort:'M16 4a12 12 0 1 0 12 12M16 9a7 7 0 1 0 7 7M16 13a3 3 0 1 0 3 3M28 6v7h-7',force:'M16 4l10 7-3 14H9L6 11ZM16 4v21M6 11h20',coeur:'M16 27Q3 17 6 10q4-7 10 1 6-8 10-1 3 7-10 17ZM16 11v9',bottes:'M10 5h8v13l9 4v5H10ZM10 22h8M4 9h4M3 14h5',
 coiffe:'M6 20q0-14 10-14t10 14v3H6ZM12 23v4M20 23v4M16 6v10',cape:'M11 5h10l1 4q6 8 4 18-10-4-20 0-2-10 4-18ZM11 5q5 5 10 0',amulette:'M6 4q2 12 10 13 8-1 10-13M16 17l5 5-5 6-5-6Z',anneau:'M16 12a8 8 0 1 0 .1 0ZM12 5h8l2 4-6 4-6-4Z',ceinture:'M3 12h26v8H3ZM12 9h8v14h-8ZM16 14v4',coffre:'M5 14q0-7 6-7h10q6 0 6 7v11H5ZM5 15h22M14 13h4v6h-4Z',
 aimant:'M7 5v12a9 9 0 0 0 18 0V5h-6v12a3 3 0 0 1-6 0V5ZM7 10h6M19 10h6',soin:'M16 6v20M6 16h20',feu:'M16 4q9 9 6 16a7 7 0 0 1-13-1q-1-5 3-8 0 4 3 4 3-4 1-11',givre:'M16 3v26M5 9l22 14M27 9L5 23M12 5l4 4 4-4M12 27l4-4 4 4',foudre:'M19 3L7 18h8l-3 11 13-16h-9Z',
 roulade:'M25 10a11 11 0 1 0 2 8M27 5v7h-7'};
export const ico=(k,c='currentColor',t=26)=>`<svg viewBox="0 0 32 32" width="${t}" height="${t}" fill="none" stroke="${c}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${I[k]||I.soin}"/></svg>`;
