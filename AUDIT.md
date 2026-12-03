# Audit de l'ancien logiciel (lecture seule)

| Sujet | Constat | Traité dans cette version |
|---|---|---|
| Poids | 1 fichier de 505 Ko : 5 polices + icônes en base64 dans le HTML, 5 400 lignes | Polices en vrais fichiers woff2 (~100 Ko, cache navigateur), code en 12 fichiers, JS minifié (44 Ko compressé) |
| Stockage | Tout le JSON de tous les matchs réécrit dans `localStorage` à chaque tag, limite ~5 Mo, **risque de perte** si plein | IndexedDB, 1 enregistrement par match, seul ce qui change est écrit (300 ms après), écriture forcée à la fermeture, plus de limite de 5 Mo |
| Ajout d'un tag | Tout l'écran est reconstruit (panel, liste, timeline, codes) ; coût qui croît avec le nombre de tags | Index des tags (fin d'une recherche O(n²)), liste « Derniers tags » limitée à 100 lignes (+ « Afficher plus ») : 35 → 20 ms/tag à 1 000 tags |
| Timeline | Un bouton DOM par tag, reconstruits à chaque tag | **Reste à faire** : dessin en canvas / virtualisation (étape suivante) |
| Vidéos | Copiées dans le stockage privé du site (OPFS) | Reste à faire : fichiers réels via l'app de bureau |
| Sauvegarde | Export manuel « Tout sauvegarder » | Sauvegarde automatique continue + même export/import (format identique) |

# Transfert depuis l'ancien site (sans le modifier)
1. Dans l'ancien site : **Mes projets → Tout sauvegarder** (télécharge un fichier .json).
2. Dans le nouveau logiciel : **Mes projets → Importer** et choisis ce fichier.
3. Tes matchs, tags, panels et listes apparaissent. (Les vidéos se relient en les rechoisissant.)
