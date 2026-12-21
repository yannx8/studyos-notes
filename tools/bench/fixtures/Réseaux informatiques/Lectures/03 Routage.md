---
type: lecture
---
# Routage

Un routeur reçoit un paquet, lit l'adresse de destination et choisit l'interface de sortie grâce à sa table de routage.
La table de routage contient les réseaux de destination, le masque, la passerelle et la métrique. Le routeur choisit la route avec le préfixe le plus long.
Le routage statique est configuré à la main par l'administrateur. Le routage dynamique utilise un protocole de routage pour apprendre les routes.
Le protocole RIP utilise le nombre de sauts comme métrique, avec un maximum de quinze sauts.
Le protocole OSPF utilise l'état des liens et l'algorithme de Dijkstra pour calculer le plus court chemin.
- Un protocole à vecteur de distance échange sa table avec ses voisins.
- Un protocole à état des liens diffuse la topologie à tous les routeurs de la zone.
Le protocole BGP échange les routes entre les systèmes autonomes sur Internet. La convergence est le temps nécessaire pour que tous les routeurs aient une vue cohérente du réseau.
