// Étoile Anthropic en calque de formes (tracé vectoriel + fond orange), dans la composition active
(function(){
  app.beginUndoGroup("Étoile Anthropic (forme)");
  var comp = app.project.activeItem;
  if (!(comp instanceof CompItem)) comp = app.project.items.addComp("Étoile", 1920, 1080, 1, 10, 30);
  // retire l'ancien calque vectoriel importé s'il existe
  for (var i = comp.numLayers; i >= 1; i--) if (comp.layer(i).name == "Étoile (vecteur)") comp.layer(i).remove();
  var sh = new Shape();
  sh.vertices = [[123.72, 24.25], [415.12, -38.94], [404.97, -99.97], [144.67, -50.11], [320.23, -267.54], [243.06, -339.13], [62.97, -116.1], [114.32, -401.2], [40.31, -415.07], [8.51, -94.1], [-135.88, -393.85], [-218.25, -354.55], [-77.37, -93.06], [-308.25, -279.29], [-356.81, -213.34], [-67.95, -10.32], [-413.06, -42.32], [-415.12, -0.95], [-410.54, 60.76], [-64.81, 28.44], [-360.99, 204.17], [-325.23, 257.17], [-39.67, 72.43], [-249.42, 331.31], [-199.84, 363.45], [2.75, 96.52], [-64.04, 409.99], [0.9, 415.07], [42.2, 413.01], [36.79, 118.51], [194.66, 367.18], [252.83, 330.05], [117.44, 126.89], [306.87, 280.84], [330.36, 252.93], [120.58, 58.81], [397.03, 126.27], [414.57, 43.18]];
  sh.inTangents = [[0, 0], [0, 0], [4.88, 19.86], [0, 0], [0, 0], [28.64, 20.55], [0, 0], [0, 0], [25.41, 2.39], [0, 0], [0, 0], [25.72, -15.98], [0, 0], [0, 0], [14.03, -23.58], [0, 0], [0, 0], [0.0, -13.97], [-2.99, -20.14], [0, 0], [0, 0], [-13.27, -16.72], [0, 0], [0, 0], [-17.36, -9.58], [0, 0], [0, 0], [-22.1, 0.0], [-13.59, 1.34], [0, 0], [0, 0], [-18.26, 13.92], [0, 0], [0, 0], [-7.42, 9.67], [0, 0], [0, 0], [-3.02, 28.67]];
  sh.outTangents = [[0, 0], [-1.89, -20.83], [0, 0], [0, 0], [-22.57, -27.0], [0, 0], [0, 0], [-23.88, -6.75], [0, 0], [0, 0], [-29.05, 10.11], [0, 0], [0, 0], [-18.27, 20.28], [0, 0], [0, 0], [-1.35, 13.61], [0.0, 20.97], [0, 0], [0, 0], [10.57, 18.61], [0, 0], [0, 0], [15.69, 11.85], [0, 0], [0, 0], [21.16, 3.32], [13.94, 0.0], [0, 0], [0, 0], [20.46, -10.79], [0, 0], [0, 0], [8.24, -8.94], [0, 0], [0, 0], [8.55, -26.63], [0, 0]];
  sh.closed = true;
  var lay = comp.layers.addShape();
  lay.name = "Étoile Anthropic";
  var grp = lay.property("Contents").addProperty("ADBE Vector Group");
  grp.name = "Étoile";
  var pth = grp.property("Contents").addProperty("ADBE Vector Shape - Group");
  pth.property("Path").setValue(sh);
  var fill = grp.property("Contents").addProperty("ADBE Vector Graphic - Fill");
  fill.property("Color").setValue([1, 109/255, 5/255]);
  lay.property("Transform").property("Position").setValue([comp.width/2, comp.height/2]);
  var s = comp.height * 0.6 / 830 * 100;
  lay.property("Transform").property("Scale").setValue([s, s]);
  comp.openInViewer();
  app.endUndoGroup();
})();
