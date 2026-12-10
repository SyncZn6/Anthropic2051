// 1) décharge After Effects (coupe l'effet Tibz Points + ses 2 calques générés, purge le cache, aperçu en demi-résolution)
// 2) ajoute un contour épais au calque "Étoile Anthropic"
(function(){
  var comp = null;
  for (var k = 1; k <= app.project.numItems; k++) {
    var it = app.project.item(k);
    if (it instanceof CompItem && it.name == "Étoile") comp = it;
  }
  if (!comp) { alert("Composition « Étoile » introuvable"); return; }

  // --- décharger
  for (var i = 1; i <= comp.numLayers; i++) {
    var l = comp.layer(i);
    if (l.name == "Calque d'effet" || l.name.indexOf("POINTS |") == 0) { try { l.enabled = false; } catch (e) {} }
  }
  try { comp.resolutionFactor = [2, 2]; } catch (e) {}
  try { app.purge(PurgeTarget.ALL_CACHES); } catch (e) {}

  // --- contour
  app.beginUndoGroup("Contour étoile");
  var lay = null;
  for (var i = 1; i <= comp.numLayers; i++) if (comp.layer(i).name == "Étoile Anthropic") lay = comp.layer(i);
  if (!lay) { alert("Calque « Étoile Anthropic » introuvable"); app.endUndoGroup(); return; }
  var g = lay.property("Contents").property(1).property("Contents");
  var col = [1, 0.42, 0.04], hasStroke = false;
  for (var j = 1; j <= g.numProperties; j++) {
    var p = g.property(j);
    if (p.matchName == "ADBE Vector Graphic - Fill") col = p.property("Color").value;
    if (p.matchName == "ADBE Vector Graphic - Stroke") hasStroke = true;
  }
  var s = hasStroke ? g.property("ADBE Vector Graphic - Stroke") : g.addProperty("ADBE Vector Graphic - Stroke");
  s.property("Color").setValue(col);
  s.property("Stroke Width").setValue(24);
  s.property("Line Join").setValue(2);
  s.property("Line Cap").setValue(2);
  app.endUndoGroup();
})();
