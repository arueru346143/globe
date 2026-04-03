function _1(md) {
  return (
    md`<div style="color: grey; font: 13px/25.5px var(--sans-serif); text-transform: uppercase;"><h1 style="display: none;">World tour</h1><a href="https://d3js.org/">D3</a> › <a href="/@d3/gallery">Gallery</a></div>

# World tour

This animation uses [d3.geoInterpolate](https://d3js.org/d3-geo/math#geoInterpolate) to interpolate a path along great arcs, and [spherical linear interpolation](https://en.wikipedia.org/wiki/Slerp) to rotate the [orthographic](/@d3/orthographic) projection.`
  )
}

function _2(html, name) {
  if (typeof name === "string") {
    return html`<div style="text-align:center; color:#94a3b8; font-size:1.2rem; padding: 20px;">${name}</div>`;
  }
  return html`<div style="background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(10px); padding: 15px 30px; border-radius: 16px; border: 1px solid rgba(255,255,255,0.1); margin: 20px auto; max-width: 400px; text-align: center; color: white;">
    <h3 style="margin: 0 0 8px 0; color: #38bdf8; font-size: 1.5rem;">${name.country}</h3>
    <div style="font-size: 0.85rem; color: #cbd5e1; margin-bottom: 5px; text-transform: uppercase; letter-spacing: 1px;">推薦當地美食</div>
    <div style="font-size: 1.3rem; font-weight: bold; color: #fbbf24;">${name.food}</div>
  </div>`;
}

function _canvas(width, d3, land, borders, countries, $0, Versor) {
  const height = Math.min(width, 720);

  const dpr = window.devicePixelRatio ?? 1;
  const canvas = d3.create("canvas")
    .attr("width", dpr * width)
    .attr("height", dpr * height)
    .style("width", `${width}px`)
    .style("cursor", "grab");
  const context = canvas.node().getContext("2d");
  context.scale(dpr, dpr);

  const projection = d3.geoOrthographic().fitExtent([[10, 10], [width - 10, height - 10]], { type: "Sphere" });
  const path = d3.geoPath(projection, context);
  const tilt = 20;

  function render(country, arc) {
    context.clearRect(0, 0, width, height);
    context.beginPath(), path({ type: "Sphere" }), context.fillStyle = "#0f172a", context.fill();
    context.beginPath(), path(land), context.fillStyle = "#334155", context.fill();
    if (country) {
      context.beginPath(), path(country), context.fillStyle = "#38bdf8", context.fill();
    }
    context.beginPath(), path(borders), context.strokeStyle = "#1e293b", context.lineWidth = 1, context.stroke();
    context.beginPath(), path({ type: "Sphere" }), context.strokeStyle = "#475569", context.lineWidth = 1.5, context.stroke();
    if (arc) {
      context.beginPath(), path(arc), context.strokeStyle = "#fbbf24", context.lineWidth = 3, context.stroke();
    }
    return context.canvas;
  }

  let activeCountry = null;
  const foodList = ["香料燉肉 🍲", "神秘秘方濃湯 🥣", "在地香草烤雞 🍗", "酥脆炸餅 🫓", "炭烤海鮮串 🍢", "辛香麵食 🍜", "炙烤大蒜起司 🧀", "手工甜點 🍮", "頂級香煎肉排 🥩", "在地鮮果沙拉 🥗", "特製發酵飲品 🍹", "濃郁奶油燴飯 🍛", "焦糖烘焙派 🥧", "香脆炸海鮮 🍤", "街頭特色小吃 🌮"];

  $0.value = "請隨意滑動地球，並點擊國家來探索美食！";
  render();

  d3.select(canvas.node()).call(d3.drag()
    .on("start", () => canvas.style("cursor", "grabbing"))
    .on("drag", (event) => {
      const r = projection.rotate();
      const sensitivity = 0.25;
      projection.rotate([r[0] + event.dx * sensitivity, r[1] - event.dy * sensitivity, r[2]]);
      render(activeCountry);
    })
    .on("end", () => canvas.style("cursor", "grab"))
  );

  d3.select(canvas.node()).on("click", (event) => {
    if (event.defaultPrevented) return;

    const [lon, lat] = projection.invert(d3.pointer(event, canvas.node()));
    if (!lon || !lat) return;

    let clickedCountry = null;
    for (const c of countries) {
      if (d3.geoContains(c, [lon, lat])) {
        clickedCountry = c;
        break;
      }
    }

    if (clickedCountry) {
      activeCountry = clickedCountry;
      const food = foodList[Math.floor(Math.random() * foodList.length)];
      $0.value = { country: clickedCountry.properties.name || "Unknown Area", food: food };
      
      const targetCentroid = d3.geoCentroid(clickedCountry);
      const r0 = projection.rotate();
      const r1 = [-targetCentroid[0], tilt - targetCentroid[1], 0];
      const iv = Versor.interpolateAngles(r0, r1);
      
      d3.transition()
        .duration(850)
        .tween("render", () => t => {
          projection.rotate(iv(t));
          render(activeCountry);
        });
    }
  });

  return canvas.node();
}


function _Versor() {
  return (
    class Versor {
      static fromAngles([l, p, g]) {
        l *= Math.PI / 360;
        p *= Math.PI / 360;
        g *= Math.PI / 360;
        const sl = Math.sin(l), cl = Math.cos(l);
        const sp = Math.sin(p), cp = Math.cos(p);
        const sg = Math.sin(g), cg = Math.cos(g);
        return [
          cl * cp * cg + sl * sp * sg,
          sl * cp * cg - cl * sp * sg,
          cl * sp * cg + sl * cp * sg,
          cl * cp * sg - sl * sp * cg
        ];
      }
      static toAngles([a, b, c, d]) {
        return [
          Math.atan2(2 * (a * b + c * d), 1 - 2 * (b * b + c * c)) * 180 / Math.PI,
          Math.asin(Math.max(-1, Math.min(1, 2 * (a * c - d * b)))) * 180 / Math.PI,
          Math.atan2(2 * (a * d + b * c), 1 - 2 * (c * c + d * d)) * 180 / Math.PI
        ];
      }
      static interpolateAngles(a, b) {
        const i = Versor.interpolate(Versor.fromAngles(a), Versor.fromAngles(b));
        return t => Versor.toAngles(i(t));
      }
      static interpolateLinear([a1, b1, c1, d1], [a2, b2, c2, d2]) {
        a2 -= a1, b2 -= b1, c2 -= c1, d2 -= d1;
        const x = new Array(4);
        return t => {
          const l = Math.hypot(x[0] = a1 + a2 * t, x[1] = b1 + b2 * t, x[2] = c1 + c2 * t, x[3] = d1 + d2 * t);
          x[0] /= l, x[1] /= l, x[2] /= l, x[3] /= l;
          return x;
        };
      }
      static interpolate([a1, b1, c1, d1], [a2, b2, c2, d2]) {
        let dot = a1 * a2 + b1 * b2 + c1 * c2 + d1 * d2;
        if (dot < 0) a2 = -a2, b2 = -b2, c2 = -c2, d2 = -d2, dot = -dot;
        if (dot > 0.9995) return Versor.interpolateLinear([a1, b1, c1, d1], [a2, b2, c2, d2]);
        const theta0 = Math.acos(Math.max(-1, Math.min(1, dot)));
        const x = new Array(4);
        const l = Math.hypot(a2 -= a1 * dot, b2 -= b1 * dot, c2 -= c1 * dot, d2 -= d1 * dot);
        a2 /= l, b2 /= l, c2 /= l, d2 /= l;
        return t => {
          const theta = theta0 * t;
          const s = Math.sin(theta);
          const c = Math.cos(theta);
          x[0] = a1 * c + a2 * s;
          x[1] = b1 * c + b2 * s;
          x[2] = c1 * c + c2 * s;
          x[3] = d1 * c + d2 * s;
          return x;
        };
      }
    }
  )
}

function _name() {
  return (
    ""
  )
}

function _countries(topojson, world) {
  return (
    topojson.feature(world, world.objects.countries).features
  )
}

function _borders(topojson, world) {
  return (
    topojson.mesh(world, world.objects.countries, (a, b) => a !== b)
  )
}

function _land(topojson, world) {
  return (
    topojson.feature(world, world.objects.land)
  )
}

function _world(FileAttachment) {
  return (
    FileAttachment("countries-110m.json").json()
  )
}

export default function define(runtime, observer) {
  const main = runtime.module();
  function toString() { return this.url; }
  const fileAttachments = new Map([
    ["countries-110m.json", { url: new URL("./files/26fc08875c617b59939afa42f6f1e1bf5e75f11dcc2e482d963b6e4128f0250d708f983050a43862ae73d016bc328d1f3f40bc0df709d5dd310f789f334c0ee8.json", import.meta.url), mimeType: "application/json", toString }]
  ]);
  main.builtin("FileAttachment", runtime.fileAttachments(name => fileAttachments.get(name)));
  main.variable(observer()).define(["md"], _1);
  main.variable(observer()).define(["html", "name"], _2);
  main.variable(observer("canvas")).define("canvas", ["width", "d3", "land", "borders", "countries", "mutable name", "Versor"], _canvas);
  main.variable(observer("Versor")).define("Versor", _Versor);
  main.define("initial name", _name);
  main.variable(observer("mutable name")).define("mutable name", ["Mutable", "initial name"], (M, _) => new M(_));
  main.variable(observer("name")).define("name", ["mutable name"], _ => _.generator);
  main.variable(observer("countries")).define("countries", ["topojson", "world"], _countries);
  main.variable(observer("borders")).define("borders", ["topojson", "world"], _borders);
  main.variable(observer("land")).define("land", ["topojson", "world"], _land);
  main.variable(observer("world")).define("world", ["FileAttachment"], _world);
  return main;
}
