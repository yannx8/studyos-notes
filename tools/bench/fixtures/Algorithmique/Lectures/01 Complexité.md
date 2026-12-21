---
type: lecture
---
# Complexité

La complexité d'un algorithme mesure le temps d'exécution et l'espace mémoire en fonction de la taille des données.
On étudie la complexité dans le meilleur cas, dans le pire cas et en moyenne. Le pire cas donne une garantie.
La notation grand O donne une borne supérieure de la croissance. Par exemple, un algorithme en O(n²) devient très lent quand n augmente.
- Une boucle simple sur n éléments a une complexité linéaire.
- Deux boucles imbriquées ont une complexité quadratique.
- La recherche dichotomique a une complexité logarithmique.
La recherche dichotomique coupe le tableau en deux à chaque étape, donc il faut seulement log n comparaisons. Le tableau doit être trié.
Le tri par insertion est quadratique dans le pire cas, le tri fusion est en n log n. La récursivité demande une pile d'appels, donc de l'espace mémoire.
