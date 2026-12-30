# Moisson d'os

Jeu de survie en 3D dans le navigateur, seul ou à deux. Deux elfes se battent pour toi, ta souris les guide.

## Lancer en local

C'est un site statique, sans installation ni compilation :

```sh
python3 -m http.server 8000
```

Ouvre ensuite <http://localhost:8000>.

## Mise en ligne

Le site <https://moisson-dos.onrender.com> publie la branche `moisson`. Après un envoi, lancer « Manual Deploy » dans Render si la mise à jour ne part pas seule.

## Organisation

| Fichier | Rôle |
| --- | --- |
| `js/data.js` | Toutes les valeurs du jeu |
| `js/sim.js` | Les règles, sans affichage |
| `js/vue.js`, `js/effets.js` | L'affichage 3D et les effets |
| `js/main.js` | Commandes, menus, salon à deux |
| `js/reseau.js` | La liaison entre deux joueurs |
| `js/annuaire.js` | Adresse et clé publique du salon Supabase |

## À deux

Les deux navigateurs font tourner la même partie et ne s'échangent que leurs commandes. `js/sim.js` doit donc donner exactement le même résultat partout : pas de `Math.random`, ni de `Math.sin` ou `Math.pow`, et l'affichage ne doit rien changer à la partie.

Crédits : voir `CREDITS.txt`.
