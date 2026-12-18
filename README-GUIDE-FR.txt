FLEUVE DE SAVOIRS — VERSION GITHUB + NETLIFY + PAGES CMS

Ce dossier est prêt à être ajouté à la racine du dépôt GitHub existant.
Il n'a pas été publié sur vos comptes : aucune action n'a été effectuée sur GitHub ou Netlify.

GITHUB
1. Décompresser le ZIP.
2. Envoyer le CONTENU du dossier fleuve_de_savoirs à la racine du dépôt.
3. Garder .pages.yml à la racine du dépôt (fichier caché).

NETLIFY
- Connecter le dépôt GitHub existant.
- La configuration netlify.toml indique : commande node scripts/build.js ; dossier publié .
- Chaque commit sur la branche publiée déclenche normalement un nouveau déploiement.
- Le script rassemble les fichiers JSON de content/lessons dans data/lessons.json.

PAGES CMS
- Se connecter à app.pagescms.org avec GitHub et ouvrir le dépôt.
- Le fichier .pages.yml décrit la collection « Leçons » et les bibliothèques de médias.
- Créer une leçon, choisir le niveau et l'une des deux matières, puis renseigner les parties et les ressources.
- Chaque sauvegarde Pages CMS crée un commit GitHub ; Netlify doit reconstruire la branche reliée.

FICHIERS HTML
Les champs d'animation et d'exercice acceptent des fichiers HTML autonomes.
Un HTML qui dépend de fichiers CSS, JS, images, audio ou modèles 3D ne fonctionne pas si seul le fichier HTML est envoyé.
Pour une animation complexe, déposer aussi toutes ses ressources dans un dossier dédié du dépôt GitHub, puis renseigner le chemin public vers son index.html dans la fiche de leçon. Ne pas supposer que Pages CMS peut téléverser un dossier complet en un seul clic.

PDF ET VIDÉOS
- PDF : bibliothèque « Documents PDF ».
- Vidéos : fichiers MP4/WebM dans « Vidéos » (limite configurée à 100 MB) ou lien externe.
- Pour les vidéos lourdes, préférer une plateforme vidéo externe.

GOOGLE SEARCH CONSOLE / ADSENSE
Remplacer VOTRE-DOMAINE dans robots.txt et sitemap.xml par le domaine définitif.
Ajouter le code de validation Search Console fourni par Google.
Ne remplacer ads.txt qu'avec la ligne officielle fournie par AdSense.
La préparation technique ne garantit ni indexation ni approbation AdSense. Prévoir politique de confidentialité, mentions légales, contact et contenus originaux.

TESTS AVANT MISE EN SERVICE
Tester sur le déploiement réel : navigation des 7 niveaux, les 2 matières, ajout/suppression de leçons dans Pages CMS, import PDF/vidéo, fichiers HTML autonomes, plein écran sur mobile et ordinateur.


MISE A JOUR DES MATIERES
Chaque niveau propose maintenant trois matières : Sciences de la Vie et de la Terre (SVT), Sciences physiques et Mathématiques. La matière Mathématiques est également disponible dans le champ de sélection Pages CMS lors de la création ou modification d’une leçon.
