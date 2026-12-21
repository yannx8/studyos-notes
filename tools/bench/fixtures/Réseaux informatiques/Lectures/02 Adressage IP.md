---
type: lecture
---
# Adressage IP

Une adresse IPv4 a 32 bits, écrits en quatre octets séparés par des points. Une adresse contient une partie réseau et une partie machine.
Le masque de sous-réseau indique quels bits désignent le réseau. Par exemple le masque 255.255.255.0 correspond au préfixe /24.
Un sous-réseau /24 contient 256 adresses, mais seulement 254 adresses utilisables pour les machines.
La première adresse est l'adresse du réseau, la dernière est l'adresse de diffusion.
Pour découper un réseau en sous-réseaux, on emprunte des bits de la partie machine.
- Les adresses privées ne sont pas routées sur Internet.
- Le protocole NAT traduit les adresses privées en adresse publique.
- Le protocole DHCP donne automatiquement une adresse aux machines du réseau.
Le calcul des sous-réseaux avec un masque de longueur variable s'appelle VLSM. L'adressage IPv6 utilise 128 bits et résout le manque d'adresses IPv4.
