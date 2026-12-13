const Art = (() => {
  const tau = Math.PI * 2;
  const rear = { x: 260, y: 311, r: 102 };
  const front = { x: 593, y: 311, r: 102 };
  const crank = { x: 402, y: 316, r: 45 };
  const cog = { ...rear, r: 22 };
  const ground = 446;
  const ink = "#29423c";
  const bikeColors = [
    { name: "绿色", paint: "#4aaa5e", highlight: "#ade3a4", detail: "#276d44" },
    { name: "蓝色", paint: "#2e9fd6", highlight: "#a0e3ff", detail: "#186689" },
    { name: "靛色", paint: "#525bbe", highlight: "#b6c0fc", detail: "#343a89" },
    { name: "紫色", paint: "#a355c4", highlight: "#e9bafa", detail: "#70348c" },
    { name: "红色", paint: "#dd5155", highlight: "#ffaba0", detail: "#a72f43" },
    { name: "橙色", paint: "#ef882f", highlight: "#ffd19b", detail: "#aa4d23" },
    { name: "黄色", paint: "#edc43c", highlight: "#fff0a5", detail: "#927017" },
  ];

  function fill(ctx, path, color, outline, width = 3) {
    const shape = new Path2D(path);
    ctx.fillStyle = color;
    ctx.fill(shape);
    if (outline) {
      ctx.strokeStyle = outline;
      ctx.lineWidth = width;
      ctx.stroke(shape);
    }
  }

  function stroke(ctx, path, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke(new Path2D(path));
  }

  function oval(ctx, x, y, rx, ry, color, outline, width = 3) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, tau);
    ctx.fillStyle = color;
    ctx.fill();
    if (outline) {
      ctx.strokeStyle = outline;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }

  function tire(ctx, wheel, angle) {
    ctx.save();
    ctx.translate(wheel.x, wheel.y);
    // Paint concentric strokes. The wheel interior stays transparent.
    [
      [90, 24, "#322d28"],
      [90, 18, "#544333"],
      [87.5, 11, "#aa7951"],
      [83, 5, "#f2e1bc"],
      [79, 3, "#52615a"],
    ].forEach(([radius, width, paint]) => {
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, tau);
      ctx.lineWidth = width;
      ctx.strokeStyle = paint;
      ctx.stroke();
    });
    ctx.restore();
    drawSpokes(ctx, wheel, angle);
  }

  function drawSpokes(ctx, wheel, angle, prototype = false) {
    ctx.save();
    ctx.translate(wheel.x, wheel.y);
    ctx.rotate(angle);
    const count = prototype ? 14 : 18;
    for (let n = 0; n < count; n += 1) {
      ctx.save();
      ctx.rotate(n * tau / count);
      stroke(ctx, "M -3 0 L 5 -77", prototype ? "#303431" : "#56665d", 2.7);
      if (!prototype) {
        stroke(ctx, "M -2 0 L 5 -76", "#e6e6d2", 1.4);
        if (n % 2 === 0) stroke(ctx, "M -3 -95 L 2 -96", "#87684c", 2);
      }
      ctx.restore();
    }
    ctx.save();
    ctx.rotate(-0.73);
    fill(ctx, "M-7 -77 Q0 -81 7 -77 L7 -51 Q0 -48 -7 -51 Z", "#f9bb54", "#754a34", 2.5);
    stroke(ctx, "M-2 -73 L-2 -56", "#ffe7a0", 2.4);
    ctx.restore();
    oval(ctx, 0, 0, 12, 12, "#a8b3a6", ink, 3);
    ctx.restore();
  }

  function tube(ctx, color, path, shine, width) {
    stroke(ctx, path, ink, width + 6);
    stroke(ctx, path, color.paint, width);
    stroke(ctx, shine, color.highlight, 3);
  }

  function body(ctx, color) {
    tube(ctx, color, "M262 311 362 193", "M275 294 357 200", 12);
    tube(ctx, color, "M263 313 402 316", "M274 310 390 312", 13);
    tube(ctx, color, "M351 161 402 316", "M352 174 395 305", 16);

    tube(ctx, color, "M550 174 C520 188 510 228 488 270 Q460 321 402 316",
      "M546 175 C518 193 504 235 481 270 Q457 311 414 311", 27);
    stroke(ctx, "M557 183 L573 245 Q581 277 593 311", "#273733", 25);
    stroke(ctx, "M557 187 L573 245 Q581 277 593 311", "#455953", 17);
    stroke(ctx, "M553 191 L569 248 Q577 278 588 301", "#64776b", 3);
    tube(ctx, color, "M545 171 535 131", "M541 162 534 135", 20);
    stroke(ctx, "M537 142 525 105 Q525 95 536 96 L557 97", "#35443c", 13);
    stroke(ctx, "M536 142 525 106 Q526 96 536 97 L552 97", "#c8c8aa", 7);
    stroke(ctx, "M549 98 L574 98", "#343e38", 15);
    stroke(ctx, "M552 95 L572 95", "#626958", 3);
    stroke(ctx, "M555 101 Q583 121 562 157", "#484b3b", 2);
    fill(ctx, "M567 111 Q579 110 581 116 L580 123 565 122Z", "#e0ab54", "#654f37", 2);

    stroke(ctx, "M347 142 355 170", "#34473f", 14);
    stroke(ctx, "M347 143 355 166", "#a7b7a5", 7);
    fill(ctx, "M307 139 Q301 130 313 125 Q325 120 342 125 Q366 131 381 130 Q390 130 388 138 Q384 145 369 147 Q349 145 332 151 Q316 153 307 139Z",
      "#353b33", "#262f2a", 4);
    stroke(ctx, "M312 132 Q325 125 345 132 Q366 137 380 134", "#68705e", 2.5);
    fill(ctx, "M312 144 L323 149 323 153 Q312 154 308 149Z", "#bc674c", "#4c4a34", 2);

    oval(ctx, 593, 311, 8, 8, "#d5d8bb", ink, 2.6);
    oval(ctx, 260, 311, 7, 7, "#cfd5bd", ink, 2.6);
    oval(ctx, crank.x, crank.y, 12, 12, "#a5c8af", ink, 3);
    oval(ctx, crank.x, crank.y, 4.5, 4.5, "#426358");
    stroke(ctx, "M514 220 L508 232 M509 218 L503 230", color.highlight, 3);
    for (const [x, y] of [[499, 249], [502, 252], [495, 255], [496, 260], [490, 262]]) {
      oval(ctx, x, y, 1.7, 1.7, color.detail);
    }
  }

  // Sample the unobstructed side of the original front tire. The stand and
  // fork in the source image stay outside this region.
  const tireSample = new Path2D();
  const sampleEdge = Math.PI / 4 + .003;
  tireSample.arc(0, 0, 124.8, -sampleEdge, sampleEdge);
  tireSample.arc(0, 0, 95.6, sampleEdge, -sampleEdge, true);
  tireSample.closePath();

  function referenceTire(ctx, image, wheel, angle) {
    ctx.save();
    ctx.translate(wheel.x, wheel.y);
    trace(ctx, currentCircle(0, 0, 89.8), "#282923", 24.4);
    ctx.rotate(angle);
    ctx.scale(wheel.r / 124.8, wheel.r / 124.8);
    for (let quarter = 0; quarter < 4; quarter += 1) {
      ctx.save();
      ctx.rotate(quarter * tau / 4);
      ctx.clip(tireSample);
      ctx.drawImage(image, -648, -547);
      ctx.restore();
    }
    ctx.restore();
    drawSpokes(ctx, wheel, angle, true);
  }

  // Trace only the fixed frame in source-image coordinates. The working
  // drivetrain and stand are drawn separately over this artwork.
  const referenceFrame = new Path2D(`
    M 241 340 Q 247 337 259 339 Q 293 346 322 343
    Q 367 335 376 346 Q 385 357 381 365 Q 380 368 365 370
    L 314 380 Q 288 391 269 392 Q 244 389 235 370 Q 227 350 241 340 Z
    M 292 383 L 317 374 L 337 417 L 342 421 L 346 433 L 338 437
    L 365 514 L 348 518 L 321 445 L 312 449 L 306 442
    Q 298 434 304 428 L 313 423 Z
    M 319 444 L 328 460 L 218 545 L 229 547 L 353 546 L 354 563
    L 204 562 Q 195 561 193 551 Q 193 542 201 535 Z
    M 504 258 Q 505 245 513 242 Q 523 241 529 247 L 551 249
    Q 559 242 569 248 L 577 254 Q 584 249 589 253
    Q 609 254 611 263 L 611 274 Q 627 277 634 288
    Q 642 300 633 307 Q 628 312 619 303 L 604 296
    Q 599 301 594 297 L 589 293 L 571 317 L 576 333
    L 585 329 L 591 344 L 587 350 L 605 395 L 611 394
    L 615 404 L 609 408 L 649 520 Q 657 533 665 538
    Q 672 550 662 561 Q 651 573 638 565 Q 627 560 628 549
    L 582 416 Q 544 454 517 514 Q 491 562 432 570
    L 431 546 Q 459 541 476 511 Q 509 433 556 381 L 569 366
    L 565 355 L 554 359 Q 547 359 546 350 Q 544 343 557 338
    L 551 321 Q 549 313 555 305 L 566 289
    Q 551 293 548 283 L 552 276 L 528 274
    Q 521 279 513 276 Q 501 273 504 258 Z
  `);

  function referenceBody(ctx, image) {
    ctx.save();
    ctx.translate(rear.x, rear.y);
    const scale = (front.x - rear.x) / (648 - 203);
    ctx.scale(scale, scale);
    ctx.translate(-203, -550);

    // The original gear covers this small section of tubing.
    stroke(ctx, "M217 554 H393 Q420 565 448 551 M334 444 L371 550", "#314044", 24);
    stroke(ctx, "M217 554 H393 Q420 565 448 551 M334 444 L371 550", "#83aeb2", 16);
    stroke(ctx, "M345 550 H393 Q417 557 438 550 M343 467 L368 530", "#b6d4d4", 3);
    ctx.save();
    ctx.clip(referenceFrame);
    ctx.drawImage(image, 0, 0);
    ctx.restore();
    stroke(ctx, "M629 304 Q645 321 626 384 Q621 408 646 467", "#272b27", 4);
    stroke(ctx, "M626 387 L627 423 M634 428 L647 469", "#aeb9bc", 4);
    oval(ctx, 648, 548, 9, 9, "#414950", "#23272a", 3);
    oval(ctx, 648, 548, 3, 3, "#858e93");
    ctx.restore();

    oval(ctx, crank.x, crank.y, 10, 10, "#83aeb2", "#314044", 2.7);
    oval(ctx, crank.x, crank.y, 4, 4, "#465c60");
  }

  function stand(ctx, fold) {
    ctx.save();
    ctx.translate(464, 284);
    ctx.rotate(fold * 1.23);
    ctx.scale(1, 1 - fold * .56);
    stroke(ctx, "M0 2 L9 143 M8 139 L-39 160 M8 139 L58 160", "#4c523c", 16);
    stroke(ctx, "M1 4 L10 140 M10 140 L-38 159 M10 140 L56 159", "#978b59", 9);
    stroke(ctx, "M-4 11 L4 133", "#c6b879", 3);
    stroke(ctx, "M-48 160 L-30 160 M48 160 L66 160", "#4e4d37", 10);
    fill(ctx, "M-14 -3 Q-11 -13 1 -12 Q11 -11 16 -3 L13 11 -13 14Z", "#c8ac62", "#5a553d");
    oval(ctx, 2, 2, 4, 4, "#665c40");
    ctx.restore();
  }

  function gear(ctx, radius, teeth, angle, big) {
    ctx.save();
    const points = new Path2D();
    for (let tooth = 0; tooth < teeth; tooth += 1) {
      [0, 0.22, 0.51, 0.73].forEach((fraction, index) => {
        const a = (tooth + fraction) * tau / teeth + angle;
        const r = radius - (index === 0 || index === 3 ? 5 : 0);
        if (tooth === 0 && index === 0) points.moveTo(r * Math.cos(a), r * Math.sin(a));
        else points.lineTo(r * Math.cos(a), r * Math.sin(a));
      });
    }
    points.closePath();
    // Keep the reflected light in scene coordinates as the teeth turn.
    const rim = ctx.createLinearGradient(-radius, -radius, radius, radius);
    rim.addColorStop(0, "#f4f9fc");
    rim.addColorStop(.36, "#bdcbd4");
    rim.addColorStop(.69, "#52636f");
    rim.addColorStop(1, "#b2c4cc");
    ctx.fillStyle = rim;
    ctx.fill(points);
    ctx.strokeStyle = "#303c44";
    ctx.lineWidth = big ? 2.7 : 2;
    ctx.stroke(points);

    const faceRadius = radius - 8;
    const face = ctx.createLinearGradient(-faceRadius, -faceRadius, faceRadius, faceRadius);
    face.addColorStop(0, "#8397a4");
    face.addColorStop(.33, "#f3f9fb");
    face.addColorStop(.51, "#c6d3db");
    face.addColorStop(.72, "#8499a7");
    face.addColorStop(1, "#dde8ed");
    oval(ctx, 0, 0, faceRadius, faceRadius, face, "#536773", 1.7);
    trace(ctx, currentCircle(0, 0, faceRadius - 2.2), "#e7f3f5a8", 1.1);
    for (let i = 0; i < (big ? 5 : 4); i += 1) {
      const a = i * tau / (big ? 5 : 4) + angle;
      const offset = radius * (big ? .56 : .47);
      const holeX = Math.cos(a) * offset;
      const holeY = Math.sin(a) * offset;
      const hole = big ? 8 : 3.1;
      oval(ctx, holeX, holeY + 1, hole, hole, "#dfeaf0");
      oval(ctx, holeX, holeY, hole, hole, "#435359", "#354248", 1);
    }
    const hub = big ? 9 : 5;
    oval(ctx, 0, 0, hub, hub, "#cad9e1", "#3d4b53", 2);
    oval(ctx, -1, -1, hub / 2.2, hub / 2.2, "#6c8290");
    ctx.restore();
  }

  function crankPart(ctx, angle = 0) {
    gear(ctx, crank.r, 23, angle, true);
    ctx.save();
    ctx.rotate(angle);
    stroke(ctx, "M0 0 L24 54", "#35424a", 14);
    stroke(ctx, "M0 0 L24 54", "#a7bbc8", 9);
    stroke(ctx, "M-1 -1 L22 51", "#ecf7f9", 2.5);
    oval(ctx, 0, 0, 5, 5, "#657c8a", "#3b4a52", 1.8);
    ctx.translate(24, 54);
    ctx.rotate(-angle);
    fill(ctx, "M-21 -6 Q-20 -11 -15 -11 H20 Q26 -10 26 -4 V5 Q25 10 20 10 H-17 Q-23 9 -23 5Z",
      "#e88943", "#623d2e", 3);
    stroke(ctx, "M-16 -6 H18", "#ffd294", 2.5);
    stroke(ctx, "M-8 -2 V4 M2 -2 V4 M12 -2 V4", "#ad5736", 2);
    ctx.restore();
  }

  function makeChain(left, right) {
    const dx = right.x - left.x;
    const dy = right.y - left.y;
    const centerline = Math.atan2(dy, dx);
    const spread = Math.acos((left.r - right.r) / Math.hypot(dx, dy));
    const top = centerline - spread;
    const bottom = centerline + spread;
    const at = (center, theta) => ({
      x: center.x + center.r * Math.cos(theta),
      y: center.y + center.r * Math.sin(theta),
    });
    const a = at(left, top);
    const b = at(right, top);
    const c = at(right, bottom);
    const d = at(left, bottom);
    const line = (from, to) => {
      const vx = to.x - from.x;
      const vy = to.y - from.y;
      const length = Math.hypot(vx, vy);
      const angle = Math.atan2(vy, vx);
      return { length, sample: (s) => ({ x: from.x + vx * s / length, y: from.y + vy * s / length, angle }) };
    };
    const arc = (circle, from, to) => ({
      length: circle.r * (to - from),
      sample(s) {
        const theta = from + s / circle.r;
        return { ...at(circle, theta), angle: theta + Math.PI / 2 };
      },
    });
    const sections = [line(a, b), arc(right, top, bottom), line(c, d), arc(left, bottom, top + tau)];
    const length = sections.reduce((total, section) => total + section.length, 0);
    const path = new Path2D();
    path.moveTo(a.x, a.y);
    path.lineTo(b.x, b.y);
    path.arc(right.x, right.y, right.r, top, bottom);
    path.lineTo(d.x, d.y);
    path.arc(left.x, left.y, left.r, bottom, top + tau);
    path.closePath();
    return { sections, length, path };
  }

  const installedChain = makeChain(cog, crank);
  const chainEntry = installedChain.sections[0].length;
  const linkPlate = new Path2D("M-2.9 -3 Q-5 -3 -5 0 T-2.9 3 H2.9 Q5 3 5 0 T2.9 -3 Z");
  const linkRidge = new Path2D("M-2.8 -1.8 H2.8");
  const linkPins = new Path2D();
  for (const x of [-2.5, 2.5]) {
    linkPins.moveTo(x + 1.1, .65);
    linkPins.arc(x, .65, 1.1, 0, tau);
  }

  function trace(ctx, path, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke(path);
  }

  function drawChain(ctx, chain, travel = 0, moving = false) {
    trace(ctx, chain.path, "#2b343b", 10);
    trace(ctx, chain.path, "#6e828f", 7);
    const links = Math.round(chain.length / 9.2);
    for (let index = 0; index < links; index += 1) {
      let distance = (index * chain.length / links + travel) % chain.length;
      for (const section of chain.sections) {
        if (distance <= section.length) {
          const { x, y, angle } = section.sample(distance);
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(angle);
          const bright = moving && index % 6 < 2;
          ctx.fillStyle = bright ? "#e6cb83" : index % 2 ? "#bbcad3" : "#93a9b7";
          ctx.fill(linkPlate);
          trace(ctx, linkPlate, "#475763", .8);
          trace(ctx, linkRidge, bright ? "#fff1b8" : "#edf5f9", 1.2);
          ctx.fillStyle = "#4c606f";
          ctx.fill(linkPins);
          ctx.restore();
          break;
        }
        distance -= section.length;
      }
    }
  }

  // The head enters the driving sprocket at its upper tangent. Distance is
  // measured in chain pitch units so the same links feed in without stretching.
  function sampleLoop(distance) {
    let d = ((distance % installedChain.length) + installedChain.length) % installedChain.length;
    for (const section of installedChain.sections) {
      if (d <= section.length) return section.sample(d);
      d -= section.length;
    }
    return installedChain.sections[0].sample(0);
  }

  const entry = sampleLoop(chainEntry);
  // A single open, flat spiral: the outside end feeds into the chainring,
  // while the rest stays neatly coiled. No overlapping turns or closed loops.
  const coilTurns=1.75, outer=70, inner=25;
  const rawCoil=[];
  for(let k=0;k<=720;k++){
    const t=k/720, theta=Math.PI+t*coilTurns*tau, r=outer+(inner-outer)*t;
    rawCoil.push({x:outer+r*Math.cos(theta),y:r*Math.sin(theta)});
  }
  const coilLength=rawCoil.slice(1).reduce((sum,p,j)=>sum+Math.hypot(p.x-rawCoil[j].x,p.y-rawCoil[j].y),0);
  const coilScale=installedChain.length/coilLength;
  const tailSamples=[{x:0,y:0,d:0}];
  for(let k=1;k<rawCoil.length;k++){
    const p=rawCoil[k],prev=tailSamples[k-1],x=p.x*coilScale,y=p.y*coilScale;
    tailSamples.push({x,y,d:prev.d+Math.hypot(x-prev.x,y-prev.y)});
  }
  const coilCenter={
    x:(Math.min(...tailSamples.map(p=>p.x))+Math.max(...tailSamples.map(p=>p.x)))/2,
    y:(Math.min(...tailSamples.map(p=>p.y))+Math.max(...tailSamples.map(p=>p.y)))/2
  };
  function sampleTail(distance){
    const d=Math.max(0,Math.min(distance,tailSamples[tailSamples.length-1].d));
    let l=0,r=tailSamples.length-1;
    while(r-l>1){const m=(l+r)>>1;if(tailSamples[m].d<d)l=m;else r=m;}
    const a=tailSamples[l],b=tailSamples[r],t=(d-a.d)/(b.d-a.d||1);
    return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,angle:Math.atan2(b.y-a.y,b.x-a.x)};
  }
  const openLinks=Math.round(installedChain.length/9.2)+1;
  const pitch=installedChain.length/(openLinks-1);
  function drawOpenChain(ctx, sample) {
    const points=Array.from({length:openLinks},(_,i)=>sample(i*pitch));
    ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
    ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));
    ctx.strokeStyle="#2b343b";ctx.lineWidth=9;ctx.stroke();
    ctx.strokeStyle="#6e828f";ctx.lineWidth=6;ctx.stroke();
    points.forEach((p,i)=>{
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);
      ctx.fillStyle=i===0?"#e5f4f8":i%2?"#bbcad3":"#93a9b7";
      ctx.fill(linkPlate);trace(ctx,linkPlate,"#475763",.8);
      trace(ctx,linkRidge,"#edf5f9",1.2);ctx.fillStyle="#4c606f";ctx.fill(linkPins);
      ctx.restore();
    });
    ctx.restore();
  }
  function drawThreading(ctx,travel){
    drawOpenChain(ctx,offset=>{
      const d=travel-offset;
      if(d>=0)return sampleLoop(chainEntry+d);
      const p=sampleTail(-d);
      return {x:entry.x+p.x,y:entry.y+p.y,angle:p.angle};
    });
  }

  function drawPart(canvas, part) {
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const scale = canvas.height / 130;
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    const size = { crank: .95, cog: 1.11, chain: .92 }[part] * scale;
    ctx.scale(size, size);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    if (part === "crank") {
      ctx.translate(-6, -12);
      crankPart(ctx, -.42);
    } else if (part === "cog") {
      gear(ctx, 36, 13, 0, false);
    } else {
      // Center the coil in the tray, but keep its outer end under the
      // pointer while dragging so the leading link snaps to the chainring.
      const dragging=canvas.id==="drag-preview";
      ctx.scale(dragging?.70:.84,dragging?.70:.84);
      if(!dragging)ctx.translate(-coilCenter.x,-coilCenter.y);
      drawOpenChain(ctx, sampleTail);
    }
    ctx.restore();
  }

  function outline(ctx, part, selected) {
    ctx.save();
    ctx.setLineDash([7, 6]);
    const border = selected ? "#ffd472" : "#fff0c5";
    const glow = selected ? "#ffe6a3a8" : "#fff8de67";
    if (part === "chain") {
      trace(ctx, installedChain.path, "#544932a0", 15);
      trace(ctx, installedChain.path, border, selected ? 10 : 8);
    } else {
      const { x, y, r } = part === "crank" ? crank : cog;
      oval(ctx, x, y, r + 8, r + 8, glow, "#534d3da0", 8);
      trace(ctx, currentCircle(x, y, r + 8), border, 5);
      ctx.setLineDash([]);
      stroke(ctx, `M${x - 8} ${y}h16 M${x} ${y - 8}v16`, "#fff8d9", 4);
    }
    ctx.restore();
  }

  function currentCircle(x, y, r) {
    const path = new Path2D();
    path.arc(x, y, r, 0, tau);
    return path;
  }

  function spark(ctx, x, y, progress) {
    if (progress >= 1) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, 2.2 * (1 - progress));
    for (let index = 0; index < 7; index += 1) {
      const a = index * tau / 7 + .25;
      const radius = 44 + progress * 37;
      const fromX = x + Math.cos(a) * radius;
      const fromY = y + Math.sin(a) * radius;
      stroke(ctx, `M${fromX} ${fromY}l${Math.cos(a) * 11} ${Math.sin(a) * 11}`, "#fff2b9", 5);
    }
    ctx.restore();
  }

  function bike(ctx, view) {
    const { color, prototype, drop, fold, installed, angles, moving, threading } = view;
    ctx.save();
    oval(ctx, 429, ground + 2, 246, 10 + drop / 12, "#302f2b2b");
    ctx.translate(0, drop);
    if (fold < 1) stand(ctx, fold);
    if (prototype) {
      referenceTire(ctx, prototype, rear, angles.rear);
      referenceTire(ctx, prototype, front, angles.front);
      referenceBody(ctx, prototype);
    } else {
      tire(ctx, rear, angles.rear);
      tire(ctx, front, angles.front);
      body(ctx, color);
    }
    if (installed.has("cog")) {
      ctx.save();
      ctx.translate(cog.x, cog.y);
      gear(ctx, cog.r, 12, angles.cog, false);
      ctx.restore();
    }
    if (installed.has("crank")) {
      ctx.save();
      ctx.translate(crank.x, crank.y);
      crankPart(ctx, angles.crank);
      ctx.restore();
    }
    if (installed.has("chain")) drawChain(ctx, installedChain, angles.chain, false);
    else if (threading != null) drawThreading(ctx,threading);
    ctx.restore();
  }

  return { tau, rear, front, crank, cog, ground, bikeColors, bike, drawPart, chainLength:installedChain.length, chainEntry };
})();
