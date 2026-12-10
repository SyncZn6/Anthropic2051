// Fige les calques "POINTS | ..." : chaque expression est remplacée par des images clés calculées image par image
// (entre la première et la dernière image clé de la forme source). Plus aucun calcul en direct ensuite.
(function(){
  var comp = app.project.activeItem;
  if (!(comp instanceof CompItem)) { alert("Ouvre la composition « Étoile »."); return; }
  var fd = 1 / comp.frameRate, total = 0;
  app.beginUndoGroup("POINTS: Figer");
  for (var r = 1; r <= comp.numLayers; r++) {
    var ly = comp.layer(r);
    if (ly.name.indexOf("POINTS |") != 0) continue;
    // forme source -> plage de temps de ses images clés
    var t0 = comp.time, t1 = comp.time;
    try {
      var si = ly.property("ADBE Effect Parade").property("Source").property(1).value;
      var src = comp.layer(si);
      var lo = 1e9, hi = -1;
      var scan = function (g, d) {
        for (var i = 1; i <= g.numProperties; i++) {
          var q = g.property(i);
          if (q.propertyType === PropertyType.PROPERTY) {
            if (q.matchName == "ADBE Vector Shape" && q.numKeys > 0) { lo = Math.min(lo, q.keyTime(1)); hi = Math.max(hi, q.keyTime(q.numKeys)); }
          } else if (d < 10) scan(q, d + 1);
        }
      };
      scan(src, 0);
      if (hi >= 0) { t0 = lo; t1 = hi; }
    } catch (e) {}
    var times = [];
    for (var t = t0; t <= t1 + fd / 2; t += fd) times.push(t);
    var jobs = [];
    var walk = function (g, d) {
      for (var i = 1; i <= g.numProperties; i++) {
        var q = g.property(i);
        if (q.propertyType === PropertyType.PROPERTY) {
          if (q.expressionEnabled && q.expression !== "") {
            var vs = [], moving = false;
            var n = (q.propertyValueType === PropertyValueType.SHAPE) ? times.length : times.length;
            for (var k = 0; k < n; k++) { var v = q.valueAtTime(times[k], false); vs.push(v); }
            if (q.propertyValueType === PropertyValueType.SHAPE) moving = times.length > 1;
            else for (var m = 1; m < vs.length; m++) if (String(vs[m]) !== String(vs[0])) moving = true;
            jobs.push({ p: q, vs: vs, moving: moving });
          }
        } else if (d < 12 && q.matchName !== "ADBE Effect Parade") walk(q, d + 1);
      }
    };
    var was = ly.locked; ly.locked = false;
    walk(ly, 0);
    for (var j = 0; j < jobs.length; j++) {
      var p = jobs[j].p;
      try {
        p.expression = "";
        if (!jobs[j].moving) p.setValue(jobs[j].vs[0]);
        else { p.setValuesAtTimes(times, jobs[j].vs); }
        total++;
      } catch (e) {}
    }
    ly.locked = was;
  }
  app.endUndoGroup();
})();
