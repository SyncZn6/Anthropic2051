// POINTS - Tibz Points (Tibzdesign)
// ScriptUI panel: draws the bezier handles of a path (points, tangent lines, handles, curve)
// as a live shape layer ("rig") driven by expressions. Works on shape paths and masks.
// Styling lives in the POINTS effect (match name "Tibz Points") on the "Calque d'effet" null.
// ES3 only (ExtendScript).
//
// Rig layout (one shape layer per source path, locked + shy, comp space):
//   effect "Source" (Layer Control)  -> the source layer (survives renames / duplicates)
//   Points / Handles / Lines / Curve groups, then "Cache".
//   Cache > Data : ONE expression computes every point once per frame, in comp space:
//                  [v0, in0, out0, v1, in1, out1, ...] (absolute positions).
//   Every marker / line reads the cache: one cheap expression each.

(function (thisObj) {
    var TOOL = "POINTS";
    var CTRL_NAME = "Calque d'effet";
    var CTRL_OLD = ["POINTS Controls"];   // earlier names: renamed on sight (AE updates the expressions that cite them)
    var FX_MATCH = "Tibz Points";
    var FX_DEFAULT_NAME = "POINTS";
    var TAG = "POINTS|rig|";           // rig layer comment: TAG + index path + "|" + vertex count
    var SKEW_SIGN = -1;                // AE group skew direction (checked in AE with a skewed group)

    // ---------- helpers ----------
    function q(s) { return '"' + String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"'; }
    function isPathProp(p) { return p && (p.matchName === "ADBE Vector Shape" || p.matchName === "ADBE Mask Shape"); }
    function isRig(layer) { return layer && String(layer.comment).indexOf(TAG) === 0; }
    var PARAMETRIC = { "ADBE Vector Shape - Rect": 1, "ADBE Vector Shape - Ellipse": 1, "ADBE Vector Shape - Star": 1 };

    // Collect every bezier path of a property tree (shape paths + masks); counts parametric shapes
    function collectPaths(group, out, info) {
        for (var i = 1; i <= group.numProperties; i++) {
            var p = group.property(i);
            if (isPathProp(p)) { out.push(p); continue; }
            if (PARAMETRIC[p.matchName]) { info.parametric++; continue; }
            if (p.propertyType !== PropertyType.PROPERTY && p.numProperties > 0) {
                if (p.matchName === "ADBE Effect Parade" || p.matchName === "ADBE Transform Group" ||
                    p.matchName === "ADBE Layer Styles" || p.matchName === "ADBE Material Options Group" ||
                    p.matchName === "ADBE Plane Options Group" || p.matchName === "ADBE Extrsn Options Group" ||
                    p.matchName === "ADBE Audio Group" || p.matchName === "ADBE Vector Transform Group") { continue; }
                collectPaths(p, out, info);
            }
        }
    }

    function layerOf(prop) { return prop.propertyGroup(prop.propertyDepth); }

    // Property index path from the layer down to prop ("3/1/2/1/2")
    function indexPath(prop) {
        var a = [];
        var p = prop;
        while (p && p.propertyDepth > 0) { a.unshift(p.propertyIndex); p = p.parentProperty; }
        return a.join("/");
    }
    function propFromIndexPath(layer, path) {
        var p = layer;
        var a = String(path).split("/");
        for (var i = 0; i < a.length; i++) {
            if (!p || a[i] === "") { return null; }
            p = p.property(parseInt(a[i], 10));
        }
        return isPathProp(p) ? p : null;
    }

    // Expression text pointing to the path ("L..." where L is the source layer) + group transforms
    function describePath(pathProp) {
        var layer = layerOf(pathProp);
        var chain = [];
        var g = pathProp.parentProperty;
        while (g && g.propertyDepth > 0) { chain.unshift(g); g = g.parentProperty; }
        var expr = "L", transforms = [], label = "";
        if (pathProp.matchName === "ADBE Mask Shape") {
            var mask = pathProp.parentProperty;
            expr = "L.mask(" + q(mask.name) + ").maskPath";
            label = mask.name;
        } else {
            for (var i = 0; i < chain.length; i++) {
                var c = chain[i];
                if (c.matchName === "ADBE Root Vectors Group") { expr = "L.content"; continue; }
                if (c.matchName === "ADBE Vectors Group") { continue; }
                if (c.matchName === "ADBE Vector Group" || c.matchName === "ADBE Vector Shape - Group") {
                    expr = (expr === "L.content") ? "L.content(" + q(c.name) + ")" : expr + ".content(" + q(c.name) + ")";
                    if (c.matchName === "ADBE Vector Group") { transforms.push(expr + ".transform"); }
                    label += (label ? " / " : "") + c.name;
                }
            }
            expr += ".path";
        }
        return { layer: layer, pathExpr: expr, transforms: transforms, label: label, ipath: indexPath(pathProp) };
    }

    // Max vertex count over keys and ~20 samples (expression-driven paths too)
    function maxVertexCount(pathProp) {
        var n = 0, k, m, v;
        try { n = pathProp.value.vertices.length; } catch (e) { }
        for (k = 1; k <= pathProp.numKeys; k++) {
            m = pathProp.keyValue(k).vertices.length;
            if (m > n) { n = m; }
        }
        var L = layerOf(pathProp);
        for (k = 0; k <= 20; k++) {
            try {
                v = pathProp.valueAtTime(L.inPoint + (L.outPoint - L.inPoint) * k / 20, false);
                if (v.vertices.length > n) { n = v.vertices.length; }
            } catch (e2) { }
        }
        return n;
    }

    // ---------- expressions ----------
    // Cache layout: 3 points per vertex [v,in,out] in comp space, then 5 parameter slots read once
    // from the effect, so the elements never touch the effect themselves (the costly part):
    // [Reveal,Scale] [PointShape,PointSize] [HandleShape,HandleSize] [FocusPoint,Dim] [FocusScale,closed]
    // [PointOutlineW,HandleOutlineW] [LineWidth,LineStyle]
    var NPARAM = 7;
    function cacheExpr(d, fxName) {
        var s = "var E=null;try{E=thisComp.layer(" + q(CTRL_NAME) + ").effect(" + q(fxName) + ");}catch(e){}\n" +
            "function g(n,d){if(E==null)return d;try{return E(n).value;}catch(e){return d;}}\n" +
            "var Q=[[g(\"Reveal\",100),g(\"Overall Scale\",100)],[g(\"Point Shape\",1),g(\"Point Size\",10)],[g(\"Handle Shape\",2),g(\"Handle Size\",8)]," +
            "[g(\"Focus Point\",0),g(\"Dim Others\",25)],[g(\"Focus Scale\",160),0],[g(\"Point Outline Width\",1.5),g(\"Handle Outline Width\",0)],[g(\"Line Width\",1.5),g(\"Line Style\",1)]];\n" +
            "var L=null;try{L=thisLayer.effect(\"Source\")(1);}catch(e){}\n" +
            "if(L==null){createPath(Q,[],[],false);}else{\n" +
            "var P=" + d.pathExpr + ";\n" +
            "var V=P.points(),I=P.inTangents(),O=P.outTangents();\n" +
            // affine matrices [a,b,c,d,e,f]: x'=a x+c y+e, y'=b x+d y+f ; mul(A,B) = A after B
            "function mul(A,B){return [A[0]*B[0]+A[2]*B[1],A[1]*B[0]+A[3]*B[1],A[0]*B[2]+A[2]*B[3],A[1]*B[2]+A[3]*B[3]," +
            "A[0]*B[4]+A[2]*B[5]+A[4],A[1]*B[4]+A[3]*B[5]+A[5]];}\n" +
            "function rot(a){var c=Math.cos(a),s=Math.sin(a);return [c,s,-s,c,0,0];}\n" +
            "function G(T){var an=T.anchorPoint,sc=T.scale,po=T.position,D=Math.PI/180;\n" +
            "var M=[1,0,0,1,-an[0],-an[1]];M=mul([sc[0]/100,0,0,sc[1]/100,0,0],M);\n" +
            // skew order and signs calibrated in AE 2027 (tools/ae_test_skew.jsx, variant C)
            "var k=T.skew;if(k){var ax=T.skewAxis*D;M=mul(rot(ax),M);M=mul([1,0," + SKEW_SIGN + "*Math.tan(k*D),1,0,0],M);M=mul(rot(-ax),M);}\n" +
            "M=mul(rot(T.rotation*D),M);M[4]+=po[0];M[5]+=po[1];return M;}\n" +
            "var M=[1,0,0,1,0,0];";
        for (var t = 0; t < d.transforms.length; t++) { s += "M=mul(M,G(" + d.transforms[t] + "));"; }
        s += "\n" +
            // layer->comp: affine from 3 samples; a 4th far sample detects 3D perspective (threeDLayer is not exposed to expressions)
            // layer plane -> comp is a homography (exact for 2D layers and for 3D layers under a perspective camera):
            // solved once from 4 toComp samples (square-to-quad), instead of one toComp per point
            "var U=1000,q0=L.toComp([0,0]),q1=L.toComp([U,0]),q2=L.toComp([U,U]),q3=L.toComp([0,U]);\n" +
            "var dx1=q1[0]-q2[0],dx2=q3[0]-q2[0],dx3=q0[0]-q1[0]+q2[0]-q3[0],dy1=q1[1]-q2[1],dy2=q3[1]-q2[1],dy3=q0[1]-q1[1]+q2[1]-q3[1];\n" +
            "var hg=0,hh=0,den=dx1*dy2-dx2*dy1;if(Math.abs(dx3)+Math.abs(dy3)>1e-9&&Math.abs(den)>1e-12){hg=(dx3*dy2-dx2*dy3)/den;hh=(dx1*dy3-dx3*dy1)/den;}\n" +
            "var ha=q1[0]-q0[0]+hg*q1[0],hb=q3[0]-q0[0]+hh*q3[0],hd=q1[1]-q0[1]+hg*q1[1],he=q3[1]-q0[1]+hh*q3[1];\n" +
            "function X(p){var u=p[0]/U,v=p[1]/U,w=hg*u+hh*v+1;return [(ha*u+hb*v+q0[0])/w,(hd*u+he*v+q0[1])/w];}\n" +
            "function W(p){return X([M[0]*p[0]+M[2]*p[1]+M[4],M[1]*p[0]+M[3]*p[1]+M[5]]);}\n" +
            "var R=[];for(var i=0;i<V.length;i++){var v=V[i];R.push(W(v));R.push(W([v[0]+I[i][0],v[1]+I[i][1]]));R.push(W([v[0]+O[i][0],v[1]+O[i][1]]));}\n" +
            "Q[4][1]=P.isClosed()?1:0;createPath(R.concat(Q),[],[],false);}";
        return s;
    }

    // Shared prelude of every rig expression: cache points + the parameter slots stored at its end
    var PRE =
        "var C=thisLayer.content('Cache').content('Data').path.points(),K=C.length-" + NPARAM + ";\n" +
        "if(K<0){C=[[100,100],[1,10],[2,8],[0,25],[160,0],[1.5,0],[1.5,1]];K=0;}\n" +
        "var n=Math.floor(K/3),Q0=C[K],Q1=C[K+1],Q2=C[K+2],Q3=C[K+3],Q4=C[K+4],Q5=C[K+5],Q6=C[K+6];\n" +
        "var R=Q0[0]/100,S=Q0[1]/100,FP=Math.round(Q3[0]),DM=Q3[1]/100,FS=Q4[0]/100,FO=(FP>0&&FP<=n);\n" +
        "function cl(x){return x<0?0:(x>1?1:x);}\n" +
        "function back(x){var c=1.70158;x=x-1;return 1+(c+1)*x*x*x+c*x*x;}\n" +
        "function eo(x){return 1-(1-x)*(1-x)*(1-x);}\n" +
        // stagger: points start over the first 55% of Reveal, pop in 20%, handles 12% later over 25%
        "function ST(i){return (n>1?i/(n-1):0)*0.55;}\n" +
        "function AP(i){return cl((R-ST(i))/0.2);}\n" +
        "function AH(i){return cl((R-ST(i)-0.12)/0.25);}\n" +
        "function LP(v,p,e){return [v[0]+(p[0]-v[0])*e,v[1]+(p[1]-v[1])*e];}\n";

    // Per-point header (rig elements and custom point layers)
    function header(fxName, i) {
        return PRE + "var i=" + i + ",isF=(FO&&FP==i+1),a=AP(i),h=AH(i);\n" +
            "function H(k){return LP(C[3*i],C[3*i+k],eo(h));}\n";
    }
    // Geometry: each family (points, handles, lines) is ONE closed path, so a rig has a dozen expressions
    // instead of four per vertex (AE re-evaluates the cache for every reader: readers are the cost).
    // The path walks the source curve vertex to vertex, drops each marker as a closed loop where it sits,
    // then walks the whole curve back. Every bridge is walked out and back on itself: zero area, and since it
    // follows the curve or a tangent line it never shows. All loops turn clockwise (screen), so overlaps add up
    // under the default non-zero rule. Outlines are a larger copy filled below (Rim): a stroke would show bridges.
    var CHAIN =
        "var V=[],I=[],O=[],Z=[0,0];\n" +
        "function pt(p,ti,to){V.push(p);I.push(ti);O.push(to);}\n" +
        "function T(i,k){return [C[3*i+k][0]-C[3*i][0],C[3*i+k][1]-C[3*i][1]];}\n" +
        "function mloop(v,ti,to){var c=V.length-1;O[c]=Z;pt(v[0],Z,to?to[0]:Z);for(var k=1;k<v.length;k++)pt(v[k],ti?ti[k]:Z,to?to[k]:Z);pt(v[0],ti?ti[0]:Z,Z);pt(V[c],Z,Z);}\n" +
        "function detour(p,f){var c=V.length-1;O[c]=Z;pt(p,Z,Z);f();pt(V[c],Z,Z);}\n" +
        // marker: 1 Square (side z), 2 Circle (diameter z), 3 Diamond, 4 Triangle (tip up); d = outward offset
        "function MK(s,c,z,d){var x=c[0],y=c[1],r;\n" +
        "if(s==2){r=z/2+d;if(r<=0)return;var k=r*0.5523;mloop([[x,y-r],[x+r,y],[x,y+r],[x-r,y]],[[-k,0],[0,-k],[k,0],[0,k]],[[k,0],[0,k],[-k,0],[0,-k]]);return;}\n" +
        "if(s==3){r=z*0.65+d*1.4142136;if(r<=0)return;mloop([[x,y-r],[x+r,y],[x,y+r],[x-r,y]]);return;}\n" +
        "if(s==4){r=z*0.62+d*2;if(r<=0)return;mloop([[x,y-r],[x+r*0.8660254,y+r/2],[x-r*0.8660254,y+r/2]]);return;}\n" +
        "r=z/2+d;if(r<=0)return;mloop([[x-r,y-r],[x+r,y-r],[x+r,y+r],[x-r,y+r]]);}\n" +
        "function WALK(draw){if(n<1)return createPath([[0,0],[0,0],[0,0]],[],[],true);\n" +
        "for(var i=0;i<n;i++){pt(C[3*i],i?T(i,1):Z,Z);draw(i);O[V.length-1]=i<n-1?T(i,2):Z;}\n" +
        "for(var j=n-2;j>=0;j--){O[V.length-1]=T(j+1,1);pt(C[3*j],T(j,2),Z);}\n" +
        "return createPath(V,I,O,true);}\n";

    // which vertices a family draws: the normal (dimmed) groups skip the focus point, the Focus group draws only it
    function pick(focus) { return "var f=(FO&&FP==i+1);if(" + (focus ? "!f" : "f") + ")return;"; }

    function exprPoints(focus, rim) {
        return PRE + CHAIN + "var w=Q5[0]*S,d=" + (rim ? "w/2" : "-w/2") + ";\n" +
            "WALK(function(i){" + pick(focus) + (rim ? "if(w<=0)return;" : "") +
            "var z=Q1[1]*S*back(AP(i))" + (focus ? "*FS" : "") + ";if(z>0.001)MK(Math.round(Q1[0]),C[3*i],z,d);});";
    }
    function exprHandles(focus, rim) {
        return PRE + CHAIN + "var w=Q5[1]*S,d=" + (rim ? "w/2" : "-w/2") + ";\n" +
            "WALK(function(i){" + pick(focus) + (rim ? "if(w<=0)return;" : "") +
            "var h=AH(i);if(h<=0)return;var e=eo(h),z=Q2[1]*S*e;if(z<=0.001)return;\n" +
            "for(var k=1;k<3;k++){var v=C[3*i],p=C[3*i+k];if(length(v,p)<0.01)continue;var q=LP(v,p,e);detour(q,function(){MK(Math.round(Q2[0]),q,z,d);});}});";
    }
    // Lines as filled geometry along the tangents: 1 Solid (square caps), 2 Dashed, 3 Dotted
    function exprLines(focus) {
        return PRE + CHAIN + "var w=Q6[0]*S,ls=Math.round(Q6[1]),hw=w/2;\n" +
            "function quad(a,b){var dx=b[0]-a[0],dy=b[1]-a[1],L=Math.sqrt(dx*dx+dy*dy);if(L<1e-4)return;var nx=dy/L*hw,ny=-dx/L*hw;\n" +
            "mloop([[a[0]+nx,a[1]+ny],[b[0]+nx,b[1]+ny],[b[0]-nx,b[1]-ny],[a[0]-nx,a[1]-ny]]);}\n" +
            "function seg(a,b){var dx=b[0]-a[0],dy=b[1]-a[1],L=Math.sqrt(dx*dx+dy*dy);if(L<0.01)return;var ux=dx/L,uy=dy/L,t;\n" +
            "if(ls==3){var P=3*w+1.5;for(t=0;t<=L+1e-6;t+=P)MK(2,[a[0]+ux*t,a[1]+uy*t],w,0);return;}\n" +
            "if(ls==2){var D=4*w+2,P2=7*w+4;for(t=0;t<L;t+=P2){var t2=Math.min(L,t+D);quad([a[0]+ux*t,a[1]+uy*t],[a[0]+ux*t2,a[1]+uy*t2]);}return;}\n" +
            "quad([a[0]-ux*hw,a[1]-uy*hw],[b[0]+ux*hw,b[1]+uy*hw]);}\n" +
            "WALK(function(i){" + pick(focus) + "if(w<=0)return;var h=AH(i);if(h<=0)return;var e=eo(h),v=C[3*i];\n" +
            "seg(v,LP(v,C[3*i+1],e));seg(v,LP(v,C[3*i+2],e));});";
    }
    // style values that live in the cache (no effect read): outline widths, line width, dash / gap
    function exprCached(body) { return PRE + body; }
    // opacity of the normal groups: dimmed while a focus point is set
    function exprDim() { return PRE + "FO?DM*100:100;"; }
    function exprCurve(d, fxName) {
        return "var C=thisLayer.content(\"Cache\").content(\"Data\").path.points(),K=C.length-" + NPARAM + ",n=Math.floor(Math.max(0,K)/3);\n" +
            "var cl=K>=0&&C[K+4][1]>0.5;\n" +
            "if(n<1){createPath([[0,0],[0,0]],[],[],false);}else{var V=[],I=[],O=[];\n" +
            "for(var i=0;i<n;i++){var v=C[3*i];V.push(v);I.push([C[3*i+1][0]-v[0],C[3*i+1][1]-v[1]]);O.push([C[3*i+2][0]-v[0],C[3*i+2][1]-v[1]]);}\n" +
            "createPath(V,I,O,cl);}";
    }
    function fx(fxName, name, def) {
        return "var E=null;try{E=thisComp.layer(" + q(CTRL_NAME) + ").effect(" + q(fxName) + ");}catch(e){}\n" +
            "var v=" + def + ";if(E!=null){try{v=E(" + q(name) + ").value;}catch(e){}}v;";
    }
    function fxScaled(fxName, name, def) {
        return "var E=null;try{E=thisComp.layer(" + q(CTRL_NAME) + ").effect(" + q(fxName) + ");}catch(e){}\n" +
            "var v=" + def + ",s=1;if(E!=null){try{v=E(" + q(name) + ").value;s=E(\"Overall Scale\").value/100;}catch(e){}}v*s;";
    }

    // ---------- controller ----------
    function findController(comp) {
        for (var i = 1; i <= comp.numLayers; i++) {
            if (comp.layer(i).name === CTRL_NAME) { return comp.layer(i); }
        }
        for (var o = 1; o <= comp.numLayers; o++) {
            for (var k = 0; k < CTRL_OLD.length; k++) {
                if (comp.layer(o).name === CTRL_OLD[k] && comp.layer(o).property("ADBE Effect Parade").property(FX_MATCH)) {
                    var wasLocked = comp.layer(o).locked; comp.layer(o).locked = false;
                    comp.layer(o).name = CTRL_NAME; comp.layer(o).locked = wasLocked;
                    return comp.layer(o);
                }
            }
        }
        return null;
    }
    // Returns the effect's current name (the user may have renamed it)
    function ensureController(comp) {
        var n = findController(comp);
        if (!n) {
            n = comp.layers.addNull();
            n.name = CTRL_NAME;
            n.label = 9;
        }
        var parade = n.property("ADBE Effect Parade");
        var e = parade.property(FX_MATCH);
        if (!e) {
            if (!parade.canAddProperty(FX_MATCH)) {
                throw new Error("The POINTS effect is not installed. Install it, then restart After Effects.");
            }
            e = parade.addProperty(FX_MATCH);
            e.name = FX_DEFAULT_NAME;
        }
        return { layer: findController(comp), fxName: e.name };
    }

    // ---------- rig ----------
    function addShape(contents, matchName, name) {
        var s = contents.addProperty(matchName);
        if (name) { s.name = name; }
        return s;
    }

    function buildRig(comp, d, n, fxName) {
        var rig = comp.layers.addShape();
        try {
            rig.name = TOOL + " | " + d.layer.name + (d.label ? " | " + d.label : "");
            rig.comment = TAG + d.ipath + "|" + n;
            rig.label = 9;
            rig.property("ADBE Transform Group").property("ADBE Anchor Point").setValue([0, 0]);
            rig.property("ADBE Transform Group").property("ADBE Position").setValue([0, 0]);
            rig.moveBefore(d.layer);
            rig.inPoint = d.layer.inPoint;
            rig.outPoint = d.layer.outPoint;

            var src = rig.property("ADBE Effect Parade").addProperty("ADBE Layer Control");
            src.name = "Source";
            src.property(1).setValue(d.layer.index);

            var root = function () { return rig.property("ADBE Root Vectors Group"); };
            var grp = function (name) { return root().property(name).property("ADBE Vectors Group"); };

            // Render order: top of the list draws on top. Cache has no paint: never rendered.
            // Focus (top): the focus point redrawn at full opacity; Points / Handles / Lines dim while it is set.
            // Each family = one path per part (Face above Rim for markers), each with a Fill.
            addShape(root(), "ADBE Vector Group", "Focus");
            addShape(root(), "ADBE Vector Group", "Points");
            addShape(root(), "ADBE Vector Group", "Handles");
            addShape(root(), "ADBE Vector Group", "Lines");
            addShape(root(), "ADBE Vector Group", "Curve");
            addShape(root(), "ADBE Vector Group", "Cache");
            addShape(grp("Cache"), "ADBE Vector Shape - Group", "Data").property("ADBE Vector Shape").expression = cacheExpr(d, fxName);

            var part = function (parent, name, expr, color, def) {
                addShape(parent(), "ADBE Vector Group", name);
                var g = function () { return parent().property(name).property("ADBE Vectors Group"); };
                addShape(g(), "ADBE Vector Shape - Group", "Path").property("ADBE Vector Shape").expression = expr;
                addShape(g(), "ADBE Vector Graphic - Fill", "Fill").property("ADBE Vector Fill Color").expression = fx(fxName, color, def);
            };
            var G = function (name) { return function () { return grp(name); }; };
            var WHITE = "[1,1,1,1]", BLUE = "[0.15,0.55,1,1]";
            part(G("Focus"), "Point Face", exprPoints(true, false), "Point Fill", WHITE);
            part(G("Focus"), "Point Rim", exprPoints(true, true), "Point Outline", BLUE);
            part(G("Focus"), "Handle Face", exprHandles(true, false), "Handle Fill", WHITE);
            part(G("Focus"), "Handle Rim", exprHandles(true, true), "Handle Outline", BLUE);
            part(G("Focus"), "Lines", exprLines(true), "Line Color", BLUE);
            part(G("Points"), "Face", exprPoints(false, false), "Point Fill", WHITE);
            part(G("Points"), "Rim", exprPoints(false, true), "Point Outline", BLUE);
            part(G("Handles"), "Face", exprHandles(false, false), "Handle Fill", WHITE);
            part(G("Handles"), "Rim", exprHandles(false, true), "Handle Outline", BLUE);
            part(G("Lines"), "Tangents", exprLines(false), "Line Color", BLUE);

            var dimNames = ["Points", "Handles", "Lines"];
            for (var dn = 0; dn < 3; dn++) {
                root().property(dimNames[dn]).property("ADBE Vector Transform Group").property("ADBE Vector Group Opacity").expression = exprDim();
            }

            // Curve: the source path itself, drawn with Line Color, revealed by Trim Paths
            addShape(grp("Curve"), "ADBE Vector Shape - Group", "Path").property("ADBE Vector Shape").expression = exprCurve(d, fxName);
            var cs = addShape(grp("Curve"), "ADBE Vector Graphic - Stroke", "Stroke");
            cs.property("ADBE Vector Stroke Color").expression = fx(fxName, "Line Color", "[0.15,0.55,1,1]");
            cs.property("ADBE Vector Stroke Width").expression = fxScaled(fxName, "Path Width", 0);
            var tr = addShape(grp("Curve"), "ADBE Vector Filter - Trim", "Trim");
            tr.property("ADBE Vector Trim End").expression = fx(fxName, "Reveal", 100).replace(/v;$/, "Math.min(100,v/0.75);");
        } catch (err) {
            try { rig.remove(); } catch (e2) { }
            throw err;
        }
        return rig;
    }

    function lockRigs(comp) {
        for (var r = 1; r <= comp.numLayers; r++) {
            var ly = comp.layer(r);
            if (isRig(ly)) { ly.shy = true; ly.locked = true; }
        }
        comp.hideShyLayers = true;
    }

    // Rigs concerned by Update / Remove: those whose source is selected, else all rigs of the comp
    function targetRigs(comp) {
        var all = [], picked = [], sel = {};
        for (var s = 0; s < comp.selectedLayers.length; s++) { sel[comp.selectedLayers[s].index] = true; }
        for (var i = 1; i <= comp.numLayers; i++) {
            var ly = comp.layer(i);
            if (!isRig(ly)) { continue; }
            all.push(ly);
            var srcIdx = 0;
            try { srcIdx = ly.property("ADBE Effect Parade").property("Source").property(1).value; } catch (e) { }
            if (sel[srcIdx] || sel[ly.index]) { picked.push(ly); }
        }
        return picked.length ? picked : all;
    }

    function activeComp() {
        var comp = app.project.activeItem;
        return (comp instanceof CompItem) ? comp : null;
    }

    // ---------- freeze: bake every expression of the rigs into plain values (no more per-frame cost) ----------
    var LIVE = false;   // true = keep the rigs expression-driven (follow the source in real time, but heavy)
    function freezeRigs(comp, rigs) {
        var n = 0;
        for (var r = 0; r < rigs.length; r++) {
            var ly = rigs[r], jobs = [];
            // times to sample = keyframes of the source path (so the baked points follow the morph / animation)
            var times = [], srcPath = null;
            try {
                var parts = String(ly.comment).split("|");
                var srcIdx = ly.property("ADBE Effect Parade").property("Source").property(1).value;
                if (srcIdx > 0 && srcIdx <= comp.numLayers) { srcPath = propFromIndexPath(comp.layer(srcIdx), parts[2]); }
                if (srcPath && srcPath.numKeys > 0) { for (var k = 1; k <= srcPath.numKeys; k++) { times.push(srcPath.keyTime(k)); } }
            } catch (e) { srcPath = null; }
            if (!times.length) { times = [comp.time]; }
            var walk = function (g, depth) {
                for (var i = 1; i <= g.numProperties; i++) {
                    var q = g.property(i);
                    if (q.propertyType === PropertyType.PROPERTY) {
                        if (q.expressionEnabled && q.expression !== "") {
                            var vs = [];
                            for (var t = 0; t < times.length; t++) { vs.push(q.valueAtTime(times[t], false)); }
                            jobs.push({ p: q, vs: vs });
                        }
                    } else if (depth < 12 && q.matchName !== "ADBE Effect Parade") { walk(q, depth + 1); }
                }
            };
            var wasLocked = ly.locked; ly.locked = false;
            walk(ly, 0);
            for (var j = 0; j < jobs.length; j++) {
                var p = jobs[j].p, vs = jobs[j].vs;
                try {
                    p.expression = "";
                    var animated = false;
                    if (times.length > 1) {
                        if (p.propertyValueType === PropertyValueType.SHAPE) { animated = true; }
                        else { for (var m = 1; m < vs.length; m++) { if (String(vs[m]) !== String(vs[0])) { animated = true; } } }
                    }
                    if (!animated) { p.setValue(vs[0]); }
                    else {
                        for (var t2 = 0; t2 < times.length; t2++) { p.setValueAtTime(times[t2], vs[t2]); }
                        if (srcPath) {
                            for (var k2 = 1; k2 <= p.numKeys && k2 <= srcPath.numKeys; k2++) {
                                try { p.setTemporalEaseAtKey(k2, srcPath.keyInTemporalEase(k2), srcPath.keyOutTemporalEase(k2)); } catch (e2) { }
                            }
                        }
                    }
                    n++;
                } catch (e) { }
            }
            ly.locked = wasLocked;
        }
        return n;
    }
    function freezeAll() {
        var comp = activeComp();
        if (!comp) { return "Open a composition first."; }
        var rigs = targetRigs(comp);
        if (!rigs.length) { return "No POINTS layers in this comp."; }
        app.beginUndoGroup("POINTS: Freeze");
        var n = freezeRigs(comp, rigs);
        app.endUndoGroup();
        return n + " expression(s) baked: no more live cost.";
    }

    // ---------- contour: stroke of the shape itself, driven by two controls on the "Calque d'effet" null ----------
    function contourSetup() {
        var comp = activeComp();
        if (!comp) { return "Open a composition first."; }
        var srcs = [], seen = {};
        var sel = comp.selectedLayers;
        for (var a = 0; a < sel.length; a++) { if (!isRig(sel[a]) && sel[a].name !== CTRL_NAME) { srcs.push(sel[a]); seen[sel[a].index] = true; } }
        if (!srcs.length) {
            var rigs = targetRigs(comp);
            for (var r = 0; r < rigs.length; r++) {
                try {
                    var si = rigs[r].property("ADBE Effect Parade").property("Source").property(1).value;
                    if (si > 0 && !seen[si]) { seen[si] = true; srcs.push(comp.layer(si)); }
                } catch (e) { }
            }
        }
        if (!srcs.length) { return "Select a shape layer (or add handles first)."; }
        app.beginUndoGroup("POINTS: Contour");
        var done = 0;
        try {
            var ctrl = ensureController(comp);
            var cl = ctrl.layer, parade = cl.property("ADBE Effect Parade");
            var wasLocked = cl.locked; cl.locked = false;
            if (!parade.property("Contour Width")) { var sw = parade.addProperty("ADBE Slider Control"); sw.name = "Contour Width"; sw.property(1).setValue(24); }
            if (!parade.property("Contour Color")) {
                var cc = parade.addProperty("ADBE Color Control"); cc.name = "Contour Color";
                var col = [1, 0.42, 0.04, 1];
                try {
                    var fg = srcs[0].property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group");
                    for (var f = 1; f <= fg.numProperties; f++) { if (fg.property(f).matchName === "ADBE Vector Graphic - Fill") { col = fg.property(f).property("ADBE Vector Fill Color").value; } }
                } catch (e) { }
                cc.property(1).setValue(col);
            }
            cl.locked = wasLocked;
            var wexp = "thisComp.layer(" + q(CTRL_NAME) + ").effect(\"Contour Width\")(1);";
            var cexp = "thisComp.layer(" + q(CTRL_NAME) + ").effect(\"Contour Color\")(1);";
            for (var i = 0; i < srcs.length; i++) {
                var root = srcs[i].property("ADBE Root Vectors Group");
                if (!root) { continue; }
                for (var g = 1; g <= root.numProperties; g++) {
                    var grp = root.property(g);
                    if (grp.matchName !== "ADBE Vector Group") { continue; }
                    var cont = grp.property("ADBE Vectors Group");
                    var st = null;
                    for (var c = 1; c <= cont.numProperties; c++) { if (cont.property(c).matchName === "ADBE Vector Graphic - Stroke") { st = cont.property(c); } }
                    if (!st) { st = cont.addProperty("ADBE Vector Graphic - Stroke"); st.name = "Contour"; }
                    st.property("ADBE Vector Stroke Width").expression = wexp;
                    st.property("ADBE Vector Stroke Color").expression = cexp;
                    try { st.property("ADBE Vector Stroke Line Join").setValue(2); st.property("ADBE Vector Stroke Line Cap").setValue(2); } catch (e) { }
                    done++;
                }
            }
        } catch (err) {
            app.endUndoGroup();
            return "Error: " + err.toString() + (err.line ? " (line " + err.line + ")" : "");
        }
        app.endUndoGroup();
        return done + " contour(s). Edit 'Contour Width' / 'Contour Color' on '" + CTRL_NAME + "'.";
    }

    // ---------- commands ----------
    function addHandles() {
        var comp = activeComp();
        if (!comp) { return "Open a composition first."; }
        var paths = [], info = { parametric: 0 };
        var sel = comp.selectedProperties;
        for (var i = 0; i < sel.length; i++) {
            var p = sel[i];
            if (isRig(layerOf(p))) { continue; }
            if (isPathProp(p)) { paths.push(p); }
            else if (p.matchName === "ADBE Vector Shape - Group") { paths.push(p.property("ADBE Vector Shape")); }
            else if (p.matchName === "ADBE Mask Atom") { paths.push(p.property("ADBE Mask Shape")); }
            else if (p.matchName === "ADBE Vector Group") { collectPaths(p, paths, info); }
            else if (PARAMETRIC[p.matchName]) { info.parametric++; }
        }
        if (paths.length === 0 && info.parametric === 0) {
            var layers = comp.selectedLayers;
            for (var j = 0; j < layers.length; j++) { if (!isRig(layers[j])) { collectPaths(layers[j], paths, info); } }
        }
        if (paths.length === 0) {
            return info.parametric ? "Rectangle / Ellipse / Star shapes: right-click them > Convert To Bezier Path first." :
                "Select a path, a mask, a group or a layer that has some.";
        }

        app.beginUndoGroup("POINTS: Add Handles");
        var made = 0;
        try {
            var targets = [];   // resolve everything before adding layers (refs get invalidated)
            for (var k = 0; k < paths.length; k++) { targets.push({ d: describePath(paths[k]), n: maxVertexCount(paths[k]) }); }
            var ctrl = ensureController(comp);
            for (var t = 0; t < targets.length; t++) { buildRig(comp, targets[t].d, targets[t].n, ctrl.fxName); made++; }
            findController(comp).moveToBeginning();
            lockRigs(comp);
            if (!LIVE) { freezeRigs(comp, targetRigs(comp)); }
        } catch (err) {
            app.endUndoGroup();
            return "Error: " + err.toString() + (err.line ? " (line " + err.line + ")" : "");
        }
        app.endUndoGroup();
        return made + " path(s) done." + (info.parametric ? " Skipped " + info.parametric + " parametric shape(s)." : "");
    }

    // Rebuild rigs from their source (new vertex count, renamed groups / masks)
    function updateHandles() {
        var comp = activeComp();
        if (!comp) { return "Open a composition first."; }
        var rigs = targetRigs(comp);
        if (!rigs.length) { return "No POINTS layers in this comp."; }
        app.beginUndoGroup("POINTS: Update");
        var done = 0, lost = 0;
        try {
            var jobs = [];
            for (var i = 0; i < rigs.length; i++) {
                var rig = rigs[i];
                var parts = String(rig.comment).split("|");      // POINTS, rig, ipath, n
                var srcIdx = 0;
                try { srcIdx = rig.property("ADBE Effect Parade").property("Source").property(1).value; } catch (e) { }
                var src = (srcIdx > 0 && srcIdx <= comp.numLayers) ? comp.layer(srcIdx) : null;
                var path = src ? propFromIndexPath(src, parts[2]) : null;
                jobs.push({ rig: rig, path: path });
            }
            var resolved = [];
            for (var j = 0; j < jobs.length; j++) {
                if (!jobs[j].path) { lost++; continue; }
                resolved.push({ rig: jobs[j].rig, d: describePath(jobs[j].path), n: maxVertexCount(jobs[j].path) });
            }
            var ctrl = ensureController(comp);
            for (var r = 0; r < resolved.length; r++) {
                resolved[r].rig.locked = false;
                var hadCustom = customsOf(comp, resolved[r].rig.name).length > 0;
                resolved[r].rig.remove();
                var nr = buildRig(comp, resolved[r].d, resolved[r].n, ctrl.fxName);
                if (hadCustom) { setPointsVisible(nr, false); }
                done++;
            }
            lockRigs(comp);
            if (!LIVE) { freezeRigs(comp, targetRigs(comp)); }
        } catch (err) {
            app.endUndoGroup();
            return "Error: " + err.toString() + (err.line ? " (line " + err.line + ")" : "");
        }
        app.endUndoGroup();
        return done + " updated." + (lost ? " " + lost + " source path(s) not found." : "");
    }

    function removeHandles() {
        var comp = activeComp();
        if (!comp) { return "Open a composition first."; }
        var rigs = targetRigs(comp);
        if (!rigs.length) { return "No POINTS layers in this comp."; }
        app.beginUndoGroup("POINTS: Remove");
        var count = rigs.length;
        for (var i = 0; i < rigs.length; i++) {
            var cs = customsOf(comp, rigs[i].name);
            for (var c = 0; c < cs.length; c++) { cs[c].locked = false; cs[c].remove(); }
            rigs[i].locked = false; rigs[i].remove();
        }
        var left = 0;
        for (var j = 1; j <= comp.numLayers; j++) { if (isRig(comp.layer(j))) { left++; } }
        var ctrl = findController(comp);
        if (!left && ctrl) { ctrl.locked = false; ctrl.remove(); }
        app.endUndoGroup();
        return count + " removed.";
    }

    // ---------- custom points (any layer, typically a precomp, copied on every vertex) ----------
    var CTAG = "POINTS|pt|";
    function isCustom(layer) { return layer && String(layer.comment).indexOf(CTAG) === 0; }
    function customsOf(comp, rigName) {
        var out = [];
        for (var i = 1; i <= comp.numLayers; i++) {
            var ly = comp.layer(i);
            if (isCustom(ly) && String(ly.comment).split("|")[2] === rigName) { out.push(ly); }
        }
        return out;
    }
    function setPointsVisible(rig, on) {
        var was = rig.locked; rig.locked = false;
        try { rig.property("ADBE Root Vectors Group").property("Points").enabled = on; } catch (e) { }
        try { rig.property("ADBE Root Vectors Group").property("Focus").property("ADBE Vectors Group").property("Point Face").enabled = on; } catch (e) { }
        try { rig.property("ADBE Root Vectors Group").property("Focus").property("ADBE Vectors Group").property("Point Rim").enabled = on; } catch (e) { }
        rig.locked = was;
    }
    function exprCustomPos(fxName, rigName, i) {
        return header(fxName, i).replace("thisLayer.content(", "thisComp.layer(" + q(rigName) + ").content(") +
            "var P=i<n?C[3*i]:[-100000,-100000];value.length>2?[P[0],P[1],value[2]]:P;";
    }
    function exprCustomScale(fxName, rigName, i, base, size0) {
        return header(fxName, i).replace("thisLayer.content(", "thisComp.layer(" + q(rigName) + ").content(") +
            "var k=Q1[1]/" + size0 + "*S*back(a)*(isF?FS:1);[" + base[0] + "*k," + base[1] + "*k" +
            (base.length > 2 ? "," + base[2] + "*k" : "") + "];";
    }
    function exprCustomOpacity(fxName, rigName, i, base) {
        return header(fxName, i).replace("thisLayer.content(", "thisComp.layer(" + q(rigName) + ").content(") +
            "(i<n&&a>0)?" + base + "*(FO&&!isF?DM:1):0;";
    }

    function customPoints() {
        var comp = activeComp();
        if (!comp) { return "Open a composition first."; }
        var sel = comp.selectedLayers, custom = null, others = {};
        for (var s = 0; s < sel.length; s++) {
            var ly = sel[s];
            if (isRig(ly) || isCustom(ly) || ly.name === CTRL_NAME) { continue; }
            // a precomp wins; otherwise the last plain layer selected
            if (!custom || (ly.source instanceof CompItem && !(custom.source instanceof CompItem))) { custom = ly; }
        }
        if (!custom) { return "Select the layer to use as point (a precomp for example), plus optionally the source layers."; }
        for (var o = 0; o < sel.length; o++) { if (sel[o] !== custom) { others[sel[o].index] = true; } }
        var rigs = [];
        for (var i = 1; i <= comp.numLayers; i++) {
            var r = comp.layer(i);
            if (!isRig(r)) { continue; }
            var srcIdx = 0;
            try { srcIdx = r.property("ADBE Effect Parade").property("Source").property(1).value; } catch (e) { }
            if (others[srcIdx] || others[r.index]) { rigs.push(r); }
        }
        if (!rigs.length) { for (var j = 1; j <= comp.numLayers; j++) { if (isRig(comp.layer(j))) { rigs.push(comp.layer(j)); } } }
        if (!rigs.length) { return "Add Handles first, then Custom Points."; }

        app.beginUndoGroup("POINTS: Custom Points");
        var made = 0;
        try {
            var ctrl = ensureController(comp);
            var size0 = 10;
            try { size0 = findController(comp).property("ADBE Effect Parade").property(ctrl.fxName).property("Point Size").value || 10; } catch (e) { }
            var tr = custom.property("ADBE Transform Group");
            var base = tr.property("ADBE Scale").value, op = tr.property("ADBE Opacity").value;
            custom.parent = null;
            for (var k = 0; k < rigs.length; k++) {
                var rig = rigs[k], rigName = rig.name;
                var old = customsOf(comp, rigName);
                for (var d = 0; d < old.length; d++) { old[d].locked = false; old[d].remove(); }
                var n = parseInt(String(rig.comment).split("|")[3], 10) || 0;
                for (var v = 0; v < n; v++) {
                    var c = custom.duplicate();
                    c.enabled = true;
                    c.name = TOOL + " | " + rigName.replace(TOOL + " | ", "") + " | Point " + (v + 1);
                    c.comment = CTAG + rigName + "|" + v;
                    c.label = 9;
                    var t = c.property("ADBE Transform Group");
                    t.property("ADBE Position").expression = exprCustomPos(ctrl.fxName, rigName, v);
                    t.property("ADBE Scale").expression = exprCustomScale(ctrl.fxName, rigName, v, base, size0);
                    t.property("ADBE Opacity").expression = exprCustomOpacity(ctrl.fxName, rigName, v, op);
                    var wasLocked = rig.locked; rig.locked = false;
                    c.moveBefore(rig);
                    rig.locked = wasLocked;
                    c.shy = true; c.locked = true;
                    made++;
                }
                setPointsVisible(rig, false);
            }
            custom.enabled = false;   // kept as the master: edit the precomp, every point follows
            comp.hideShyLayers = true;
        } catch (err) {
            app.endUndoGroup();
            return "Error: " + err.toString() + (err.line ? " (line " + err.line + ")" : "");
        }
        app.endUndoGroup();
        return made + " custom point(s) on " + rigs.length + " path(s). Edit '" + custom.name + "' to change them all.";
    }

    // Expose for tests
    $.global.POINTS = {
        customPoints: customPoints,
        freezeAll: freezeAll, contourSetup: contourSetup, addHandles: addHandles, updateHandles: updateHandles, removeHandles: removeHandles,
        describePath: describePath, CTRL_NAME: CTRL_NAME,
        _gen: { cache: cacheExpr, points: exprPoints, handles: exprHandles, lines: exprLines, curve: exprCurve, dim: exprDim, header: header, PRE: PRE, NPARAM: NPARAM }
    };
    if ($.global.POINTS_HEADLESS) { return; }

    // ---------- UI ----------
    function buildUI(obj) {
        var w = (obj instanceof Panel) ? obj : new Window("palette", TOOL, undefined, { resizeable: true });
        w.orientation = "column";
        w.alignChildren = ["fill", "top"];
        w.spacing = 6; w.margins = 10;
        var add = w.add("button", undefined, "Add Handles");
        var row = w.add("group");
        row.orientation = "row"; row.alignChildren = ["fill", "center"]; row.spacing = 6;
        var upd = row.add("button", undefined, "Update");
        var rem = row.add("button", undefined, "Remove");
        var cus = w.add("button", undefined, "Custom Points");
        var cnt = w.add("button", undefined, "Contour (épaisseur / couleur)");
        cnt.helpTip = "Ajoute un contour à la forme, réglable via 'Contour Width' et 'Contour Color' sur le calque d'effet.";
        cnt.onClick = function () { info.text = contourSetup(); };
        var frz = w.add("button", undefined, "Freeze (alléger)");
        var live = w.add("checkbox", undefined, "Live (expressions, lourd)");
        live.value = false;
        live.onClick = function () { LIVE = live.value; };
        frz.helpTip = "Fige les expressions des rigs en valeurs fixes : plus aucun calcul par image.";
        frz.onClick = function () { info.text = freezeAll(); };
        var info = w.add("statictext", undefined, "Select a path, a mask or a layer.", { multiline: true });
        info.preferredSize.height = 34;
        add.helpTip = "Draw the bezier handles of the selected paths. Style them with the POINTS effect on the 'Calque d\'effet' null.";
        upd.helpTip = "Rebuild after adding points to a path (selected sources, or all).";
        rem.helpTip = "Delete the handles (selected sources, or all).";
        add.onClick = function () { info.text = addHandles(); };
        upd.onClick = function () { info.text = updateHandles(); };
        rem.onClick = function () { info.text = removeHandles(); };
        cus.helpTip = "Select a layer (a precomp for example): it is copied on every point of the handles. Edit the original to change them all.";
        cus.onClick = function () { info.text = customPoints(); };
        w.onResizing = w.onResize = function () { this.layout.resize(); };
        if (w instanceof Window) { w.center(); w.show(); } else { w.layout.layout(true); }
        return w;
    }
    buildUI(thisObj);
})(this);