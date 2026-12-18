/* Données du siège, partagées par l'accueil (app.js) et le jeu (jeu.js).
   Après une AG : ajouter la date bloquée dans BLOCKS, et mettre END à la date du jour. */
const BLOCKS = ['2026-10-06','2026-10-08','2026-10-13','2026-10-15','2026-10-19','2026-10-20','2026-11-03','2026-11-10','2026-11-12','2026-11-17','2026-11-20','2026-11-26','2026-12-01','2026-12-08','2026-12-09','2026-12-15'];
const HOLIDAY = '2026-11-11', BREAK_WEEK = '2026-10-26', END = '2026-12-18';
/* Le Grinch : s'il y a un blocage entre ces deux dates, la quête « Le Grinch » est accomplie et le skin du Grinch s'active */
const GRINCH_FROM = '2026-12-14', GRINCH_TO = '2026-12-18';
/* aperçu : true affiche le skin du Grinch sans attendre le blocage (laisser à false en ligne) */
const GRINCH_PREVIEW = false;
/* semaines de trêve du Solstice d'hiver (affichées dans le registre, hors calculs) */
const TRUCE_WEEKS = ['2026-12-21', '2026-12-28'];
