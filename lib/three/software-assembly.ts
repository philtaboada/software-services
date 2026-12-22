import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

/** One conceptual request, expressed through interface, logic and integration. */
export function createSoftwareAssembly(brand: THREE.Group) {
  const model = new THREE.Group();
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  const geometry = <T extends THREE.BufferGeometry>(value: T) => { geometries.add(value); return value; };
  const material = <T extends THREE.Material>(value: T) => { materials.add(value); return value; };
  const font = getComputedStyle(document.body).fontFamily;
  const mono = '"SFMono-Regular", Consolas, "Liberation Mono", monospace';
  const dark = material(new THREE.MeshPhysicalMaterial({ color: 0x071510, metalness: 0.35, roughness: 0.32, clearcoat: 0.7, envMapIntensity: 0.5 }));
  const edge = material(new THREE.LineBasicMaterial({ color: 0x75ae92, transparent: true, opacity: 0.45 }));
  const greenFace = material(new THREE.MeshBasicMaterial({ color: 0x01fd91, toneMapped: false }));
  const greenCut = material(new THREE.MeshPhysicalMaterial({ color: 0x07582f, metalness: 0.55, roughness: 0.28, clearcoat: 0.8, envMapIntensity: 0.8 }));
  const pulseMaterial = material(new THREE.MeshBasicMaterial({ color: 0xc5ffe2, toneMapped: false }));

  function canvasTexture(width: number, height: number, paint: (ctx: CanvasRenderingContext2D) => void) {
    const canvas = document.createElement("canvas");
    canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");
    paint(ctx);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
    textures.add(map);
    return map;
  }
  function rounded(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, radius: number, fill: string, stroke?: string) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, radius); ctx.fillStyle = fill; ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); }
  }
  function text(ctx: CanvasRenderingContext2D, value: string, x: number, y: number, size: number, color = "#dbe8e0", weight = 400, code = false) {
    ctx.fillStyle = color; ctx.font = `${weight} ${size}px ${code ? mono : font}`; ctx.fillText(value, x, y);
  }
  function chrome(ctx: CanvasRenderingContext2D, title: string, width: number) {
    ctx.fillStyle = "#0c1712"; ctx.fillRect(0, 0, width, 72);
    ctx.strokeStyle = "#233c2e"; ctx.beginPath(); ctx.moveTo(0, 72); ctx.lineTo(width, 72); ctx.stroke();
    ["#608171", "#466652", "#01fd91"].forEach((color, i) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(30 + i * 20, 35, 4, 0, Math.PI * 2); ctx.fill(); });
    text(ctx, title, 112, 43, 20, "#afc6b8", 400, true);
  }
  function sheet(width: number, height: number, map: THREE.Texture) {
    const group = new THREE.Group();
    const body = new THREE.Mesh(geometry(new RoundedBoxGeometry(width, height, 0.065, 2, 0.045)), dark);
    group.add(body);
    const face = new THREE.Mesh(geometry(new THREE.PlaneGeometry(width - 0.04, height - 0.04)), material(new THREE.MeshBasicMaterial({ map, toneMapped: false })));
    face.position.z = 0.035; group.add(face);
    group.add(new THREE.LineSegments(geometry(new THREE.EdgesGeometry(body.geometry, 35)), edge));
    model.add(group);
    return group;
  }

  const appMap = canvasTexture(1440, 1050, (ctx) => {
    ctx.fillStyle = "#0a1510"; ctx.fillRect(0, 0, 1440, 1050); chrome(ctx, "workspace / operación", 1440);
    ctx.fillStyle = "#0d1c14"; ctx.fillRect(0, 73, 250, 977);
    text(ctx, "wavys", 90, 133, 32, "#e4f0e8", 600);
    text(ctx, "WORKSPACE", 32, 203, 17, "#719781", 500, true);
    rounded(ctx, 20, 230, 210, 55, 8, "#153e28");
    text(ctx, "Solicitudes", 47, 266, 22, "#01fd91", 500);
    text(ctx, "Contactos", 47, 332, 22, "#8eac99");
    text(ctx, "Automatizaciones", 47, 398, 22, "#8eac99");
    text(ctx, "Integraciones", 47, 464, 22, "#8eac99");
    text(ctx, "Tu operación.", 300, 156, 46, "#eff7f1", 500);
    text(ctx, "Todo conectado.", 300, 212, 46, "#01fd91", 500);
    text(ctx, "Un flujo, desde la solicitud hasta la respuesta.", 303, 266, 23, "#86a591");
    rounded(ctx, 304, 312, 1060, 103, 12, "#10241a", "#2d543e");
    text(ctx, "Solicitud de propuesta", 333, 354, 25, "#dcebe1", 500);
    text(ctx, "Diseñar e integrar un sistema a medida", 333, 388, 21, "#89ab96");
    rounded(ctx, 1125, 340, 207, 47, 23, "#163d28"); text(ctx, "Nueva solicitud", 1144, 370, 19, "#68e2a0", 500);
    const columns = [
      {x:304,title:"ENTRADA",subtitle:"Información del proyecto",lines:["Objetivo del negocio", "Canales y herramientas", "Alcance del sistema"]},
      {x:664,title:"EN PROCESO",subtitle:"Reglas + automatización",lines:["Validar información", "Preparar el contexto", "Asignar al equipo"]},
      {x:1024,title:"SIGUIENTE PASO",subtitle:"Respuesta con contexto",lines:["Propuesta del proyecto", "Equipo responsable", "Seguimiento"]},
    ];
    columns.forEach((column, i) => {
      text(ctx, column.title, column.x, 485, 17, "#789d87", 500, true);
      rounded(ctx, column.x, 511, 335, 302, 12, i === 1 ? "#102c1c" : "#0f2017", i === 1 ? "#3b8357" : "#203f2b");
      text(ctx, column.subtitle, column.x + 22, 557, 21, "#d3e4d9", 500);
      column.lines.forEach((line,j) => { ctx.strokeStyle = i === 1 ? "#3bad6c" : "#345e43"; ctx.strokeRect(column.x + 23, 594 + j*61, 15, 15); text(ctx,line,column.x+51,608+j*61,19,"#91b29d"); });
    });
    ctx.strokeStyle = "#20402d"; ctx.beginPath(); ctx.moveTo(304,871); ctx.lineTo(1364,871); ctx.stroke();
    text(ctx,"DISEÑADO PARA TU FORMA DE TRABAJAR",304,920,18,"#71917d",400,true);
    text(ctx,"Interfaz · Automatización · Integraciones",304,970,24,"#bbd2c3");
  });
  const app = sheet(4.6,3.35,appMap);
  app.position.set(0.8,0.65,-0.3); app.rotation.set(0,-0.08,-0.035);
  brand.scale.setScalar(0.077); brand.position.set(-1.94,1.27,0.12); app.add(brand);

  const codeMap = canvasTexture(1100,940,(ctx) => {
    ctx.fillStyle = "#08140e"; ctx.fillRect(0,0,1100,940); chrome(ctx,"workflow.ts",1100);
    text(ctx,"LÓGICA DEL SISTEMA",47,135,20,"#82a18e",500,true);
    const lines: [string,string][] = [
      ["// Una solicitud. Todo conectado.","#51735d"],
      ["export async function process(request) {","#d6eee0"],
      ["  const project = validate(request);","#8ddeb3"],
      ["", "#fff"],
      ["  const context = await ai.prepare({","#b3d6c1"],
      ["    goal: project.goal,","#90baa0"],
      ["    source: 'website',","#78d6b7"],
      ["  });","#90baa0"],
      ["", "#fff"],
      ["  await crm.create(project, context);","#8ddeb3"],
      ["  await team.assign(project);","#8ddeb3"],
      ["", "#fff"],
      ["  return nextStep('propuesta');","#d1e9db"],
      ["}","#d1e9db"],
    ];
    lines.forEach(([line,color],i) => { text(ctx,String(i+1).padStart(2,"0"),37,208+i*42,20,"#365541",400,true); text(ctx,line,100,208+i*42,30,color,400,true); });
    rounded(ctx,40,827,1020,64,8,"#10291a","#254b32"); text(ctx,"INTERFAZ → LÓGICA → INTEGRACIÓN",66,869,21,"#60ce91",500,true);
  });
  const code = sheet(3.8,3.25,codeMap);
  code.position.set(-1.05,-0.27,0.2); code.rotation.set(0.025,0.075,0.055);

  const apiMap = canvasTexture(800,410,(ctx) => {
    ctx.fillStyle = "#0c2117"; ctx.fillRect(0,0,800,410);
    text(ctx,"INTEGRACIÓN / API",37,57,20,"#67d69a",500,true);
    text(ctx,"{",39,126,27,"#cbecda",400,true);
    text(ctx,'  "project": "software a medida",',39,178,25,"#9dcab0",400,true);
    text(ctx,'  "next": "propuesta",',39,230,25,"#9dcab0",400,true);
    text(ctx,'  "context": "conectado"',39,282,25,"#79dbb2",400,true);
    text(ctx,"}",39,334,27,"#cbecda",400,true);
  });
  const api = sheet(2.55,1.3,apiMap);
  api.position.set(1.33,-1.32,0.8); api.rotation.set(-0.025,-0.14,-0.035);

  // Solid code punctuation supplies a recognisable silhouette even at mobile scale.
  const glyph = new THREE.Group();
  function extrude(points: number[][]) {
    const shape = new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y))); shape.closePath();
    const volume = geometry(new THREE.ExtrudeGeometry(shape,{depth:0.2,bevelEnabled:true,bevelThickness:0.035,bevelSize:0.035,bevelSegments:5,steps:1,curveSegments:10}));
    glyph.add(new THREE.Mesh(volume,[greenFace,greenCut]));
  }
  const chevron = [[-0.26,0.72],[-0.04,0.51],[-0.58,0],[-0.04,-0.51],[-0.26,-0.72],[-1.04,0]];
  extrude(chevron.map(([x,y])=>[x-0.28,y]));
  extrude(chevron.map(([x,y])=>[-x+0.5,y]));
  extrude([[-0.23,-0.91],[0.04,-0.91],[0.47,0.91],[0.2,0.91]]);
  glyph.position.set(-1.22,-1.3,1.2); glyph.rotation.set(-0.05,-0.12,-0.06); model.add(glyph);

  const routes: THREE.CatmullRomCurve3[] = [];
  const pulseMeshes: THREE.Mesh[] = [];
  const routeMaterial = material(new THREE.MeshBasicMaterial({color:0x01fd91,transparent:true,opacity:0.55,toneMapped:false}));
  const pulseGeometry = geometry(new THREE.SphereGeometry(0.027,10,8));
  const pathPoints = [
    [[-2.87,0.6,0.27],[-3.1,0.6,0.4],[-3.1,-0.6,0.7],[-2,-0.85,1.2]],
    [[0.1,-1.4,1.24],[0.42,-1.72,1.3],[1.3,-1.72,1.2],[1.3,-1.32,0.84]],
  ];
  pathPoints.forEach(points=>{
    const route = new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(p[0],p[1],p[2])),false,"centripetal"); routes.push(route);
    model.add(new THREE.Mesh(geometry(new THREE.TubeGeometry(route,40,0.01,6,false)),routeMaterial));
    const pulse = new THREE.Mesh(pulseGeometry,pulseMaterial); model.add(pulse); pulseMeshes.push(pulse);
  });
  const started = performance.now();
  let pulseUntil = started+2100;
  let reveal = 0;
  let spread = 0;
  return {
    model,
    energize() { pulseUntil = performance.now()+1300; },
    update(time: number, delta: number, activity: number, reduced: boolean) {
      reveal = reduced ? 1 : THREE.MathUtils.damp(reveal,1,5,delta);
      const targetSpread = reduced ? 0 : Math.min(activity,1)*0.22;
      spread = reduced ? 0 : THREE.MathUtils.damp(spread,targetSpread,6,delta);
      app.position.z = -0.3-spread+(1-reveal)*0.28;
      code.position.z = 0.2+spread-(1-reveal)*0.3;
      api.position.z = 0.8+spread*0.5;
      glyph.position.z = 1.2+spread*0.4;
      const pulsing = !reduced && time<pulseUntil;
      pulseMeshes.forEach((pulse,i)=>{pulse.visible=pulsing;if(pulsing)pulse.position.copy(routes[i].getPointAt(THREE.MathUtils.euclideanModulo((time-started)/1350+i*0.38,1)));});
      return (1-reveal)>0.0001 || Math.abs(spread-targetSpread)>0.0001 || pulsing;
    },
    dispose() { geometries.forEach(item=>item.dispose()); materials.forEach(item=>item.dispose()); textures.forEach(item=>item.dispose()); },
  };
}
