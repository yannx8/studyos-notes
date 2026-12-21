---
type: lecture
---
# Modèle OSI

Le modèle OSI décrit la communication dans un réseau avec sept couches. Chaque couche rend un service à la couche supérieure.
La couche physique transmet les bits sur le support de transmission. La couche liaison de données gère les trames et les adresses MAC.
La couche réseau s'occupe de l'adressage et du routage des paquets. Le protocole IP travaille sur cette couche.
La couche transport assure la communication entre les processus. Le protocole TCP est fiable, le protocole UDP est plus rapide mais sans garantie.
- La couche session gère le dialogue entre les applications.
- La couche présentation s'occupe du format des données et du chiffrement.
- La couche application fournit les services aux utilisateurs, par exemple HTTP, DNS et SMTP.
L'encapsulation ajoute un en-tête à chaque couche quand les données descendent. Le récepteur retire les en-têtes quand les données remontent.
Le modèle TCP/IP est plus simple, avec quatre couches.
