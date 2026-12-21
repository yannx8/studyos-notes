---
type: lecture
---
# Graphes

Un graphe est composé de sommets et d'arêtes. Un graphe est orienté quand les arêtes ont un sens.
On représente un graphe par une matrice d'adjacence ou par des listes d'adjacence. La matrice demande un espace quadratique.
Le parcours en largeur utilise une file et visite les sommets par distance croissante depuis le sommet de départ.
Le parcours en profondeur utilise une pile, ou la récursivité, et explore un chemin jusqu'au bout avant de revenir en arrière.
- Un chemin est une suite de sommets reliés par des arêtes.
- Un cycle est un chemin qui revient au sommet de départ.
- Un arbre est un graphe connexe sans cycle.
L'algorithme de Dijkstra calcule le plus court chemin depuis un sommet dans un graphe avec des poids positifs. L'algorithme de Bellman-Ford accepte les poids négatifs.
L'arbre couvrant de poids minimum se calcule avec l'algorithme de Kruskal ou de Prim.
