/* Anthropic 2051 · traductions du site. Concept fictif.
   La langue choisie dans Profil > Mes préférences (a51-prefs.langue) charge son dictionnaire : assets/js/lang/<langue>.js
   (anglais, espagnol, chinois, japonais, russe). Chaque dictionnaire associe le texte français exact à sa traduction ;
   dans les clés, « # » remplace un nombre (compte.js remet les nombres de la page). compte.js applique la traduction à toute la page,
   au chat Oracle et à la recherche. Pour corriger une traduction : modifier la ligne dans le fichier de la langue. */
(function(){
  var l='fr';try{l=(JSON.parse(localStorage.getItem('a51-prefs'))||{}).langue||'fr'}catch(e){}
  if(['en','es','zh','ja','ru'].indexOf(l)<0)return;
  var s=document.currentScript&&document.currentScript.src||'',b=s.slice(0,s.lastIndexOf('/')+1);
  document.write('<script src="'+b+'lang/'+l+'.js"><\/script>');
})();
