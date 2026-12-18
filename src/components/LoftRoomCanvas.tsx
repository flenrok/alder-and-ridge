import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  DaylightMode,
  FLOOR_FINISHES,
  FloorFinishId,
  LOFT_TYPES,
  LoftTypeId,
  ROOM_TYPES,
  RoomTypeId,
  WALL_FINISHES,
  WallFinishId,
} from '../data/loftData';

export type CameraPreset = 'iso' | 'interior' | 'plan';

interface LoftRoomCanvasProps {
  loftType: LoftTypeId;
  roomType: RoomTypeId | null;
  floorFinish: FloorFinishId;
  wallFinish: WallFinishId;
  daylight: DaylightMode;
  cameraPreset: CameraPreset;
  presetTrigger: number;
}

// Reusable math scratch objects outside render loop
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();

function createWoodFloorTexture(baseHex: string, grainHex: string, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);

    const plankRows = 6;
    const rowH = 256 / plankRows;
    for (let r = 0; r < plankRows; r++) {
      const y = r * rowH;
      ctx.fillStyle = r % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)';
      ctx.fillRect(0, y, 256, rowH);

      ctx.strokeStyle = grainHex;
      ctx.globalAlpha = 0.16;
      ctx.lineWidth = 1;
      for (let g = 0; g < 4; g++) {
        const gy = y + 5 + ((g * 9 + r * 5) % (rowH - 8));
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(85, gy + ((g % 3) - 1) * 2, 170, gy - ((g % 2) * 2), 256, gy);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      ctx.fillStyle = grainHex;
      ctx.globalAlpha = 0.35;
      ctx.fillRect(0, y, 256, 1.5);
      const staggerX = ((r * 89) % 200) + 24;
      ctx.fillRect(staggerX, y, 1.5, rowH);
      ctx.globalAlpha = 1;
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.5, 2.5);
  tex.anisotropy = Math.min(4, maxAnisotropy);
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 22, 128, 128, 124);
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.28)');
    grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.12)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function disposeGroup(group: THREE.Group) {
  group.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      mesh.geometry.dispose();
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => m.dispose());
      } else if (mesh.material) {
        mesh.material.dispose();
      }
    }
  });
}

function buildLoftStructure(
  loftType: LoftTypeId,
  wallHex: string,
  floorMat: THREE.MeshStandardMaterial,
  isSoftwareGl: boolean
): THREE.Group {
  const group = new THREE.Group();

  const wallMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(wallHex),
    roughness: 0.86,
    metalness: 0.02,
  });
  const slabMat = new THREE.MeshStandardMaterial({
    color: 0xd7dde8,
    roughness: 0.72,
    metalness: 0.05,
  });
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.32,
    metalness: 0.75,
  });
  const oakBeamMat = new THREE.MeshStandardMaterial({
    color: 0xc29b6c,
    roughness: 0.62,
    metalness: 0.04,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    roughness: 0.08,
    metalness: 0.18,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
  });
  const sunShaftMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  });

  // Base architectural slab (bottom-center grounded at y = 0)
  const slab = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.22, 4.6), slabMat);
  slab.position.set(0, 0.11, 0);
  slab.receiveShadow = true;
  slab.castShadow = true;
  group.add(slab);

  // Hardwood floor deck (offset +0.02 above slab to prevent Z-fighting)
  const floorDeck = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.04, 4.2), floorMat);
  floorDeck.position.set(0, 0.24, 0);
  floorDeck.receiveShadow = true;
  group.add(floorDeck);

  // Skirting boards along back & left walls
  const skirtBack = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.14, 0.04), wallMat);
  skirtBack.position.set(0, 0.33, -2.08);
  group.add(skirtBack);

  const skirtLeft = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 4.2), wallMat);
  skirtLeft.position.set(-2.58, 0.33, 0);
  group.add(skirtLeft);

  // Low knee wall on front/right cutaway edge so interior stays open & visible
  const kneeWall = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.38, 0.14), wallMat);
  kneeWall.position.set(0, 0.43, 2.03);
  kneeWall.castShadow = true;
  kneeWall.receiveShadow = true;
  group.add(kneeWall);

  if (loftType === 'dormer') {
    // Left gable wall (pitched silhouette)
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.45, 4.2), wallMat);
    leftWall.position.set(-2.6, 1.44, 0);
    leftWall.castShadow = true;
    leftWall.receiveShadow = true;
    group.add(leftWall);

    // Back dormer vertical wall with wide window cutout
    const backWallLeft = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.45, 0.18), wallMat);
    backWallLeft.position.set(-2.05, 1.44, -2.05);
    backWallLeft.castShadow = true;
    backWallLeft.receiveShadow = true;
    group.add(backWallLeft);

    const backWallRight = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.45, 0.18), wallMat);
    backWallRight.position.set(2.05, 1.44, -2.05);
    backWallRight.castShadow = true;
    backWallRight.receiveShadow = true;
    group.add(backWallRight);

    const backWallBottom = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.72, 0.18), wallMat);
    backWallBottom.position.set(0, 0.58, -2.05);
    backWallBottom.receiveShadow = true;
    group.add(backWallBottom);

    const backWallTop = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.32, 0.18), wallMat);
    backWallTop.position.set(0, 2.51, -2.05);
    group.add(backWallTop);

    // Dark aluminium casement window assembly (3-pane)
    const winGroup = new THREE.Group();
    const outerTop = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.08, 0.12), frameMat);
    outerTop.position.set(0, 2.32, -2.05);
    const outerBot = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.08, 0.14), frameMat);
    outerBot.position.set(0, 0.96, -2.05);
    const mullionL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.38, 0.12), frameMat);
    mullionL.position.set(-0.5, 1.64, -2.05);
    const mullionR = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.38, 0.12), frameMat);
    mullionR.position.set(0.5, 1.64, -2.05);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(2.92, 1.32), glassMat);
    pane.position.set(0, 1.64, -2.05);
    winGroup.add(outerTop, outerBot, mullionL, mullionR, pane);
    group.add(winGroup);

    // Dormer flat ceiling canopy + oak ridge beam
    const flatCeiling = new THREE.Mesh(new THREE.BoxGeometry(5.38, 0.14, 2.5), wallMat);
    flatCeiling.position.set(-0.04, 2.66, -0.88);
    flatCeiling.castShadow = true;
    group.add(flatCeiling);

    // Sloped front ceiling rafters
    const slopePanel = new THREE.Mesh(new THREE.BoxGeometry(5.38, 0.12, 2.1), wallMat);
    slopePanel.position.set(-0.04, 2.02, 1.12);
    slopePanel.rotation.x = 0.58;
    slopePanel.castShadow = true;
    group.add(slopePanel);

    const ridgeBeam = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.18, 0.18), oakBeamMat);
    ridgeBeam.position.set(-0.04, 2.54, 0.25);
    ridgeBeam.castShadow = true;
    group.add(ridgeBeam);

    // Sunlight pool on floor
    const sunPool = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.6), sunShaftMat);
    sunPool.rotation.x = -Math.PI / 2;
    sunPool.position.set(0, 0.265, -0.95);
    group.add(sunPool);
  } else if (loftType === 'hip') {
    // Full vertical gable end wall on the left with side window
    const gableBack = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.55, 4.2), wallMat);
    gableBack.position.set(-2.6, 1.49, 0);
    gableBack.castShadow = true;
    gableBack.receiveShadow = true;
    group.add(gableBack);

    // Tall rear wall with pitched apex & window
    const rearWall = new THREE.Mesh(new THREE.BoxGeometry(5.36, 2.25, 0.18), wallMat);
    rearWall.position.set(0, 1.34, -2.05);
    rearWall.castShadow = true;
    rearWall.receiveShadow = true;
    group.add(rearWall);

    // Gable window on left side wall
    const sideFrame = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.15, 1.35), frameMat);
    sideFrame.position.set(-2.55, 1.5, -0.4);
    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.0, 1.2), glassMat);
    sideGlass.position.set(-2.55, 1.5, -0.4);
    group.add(sideFrame, sideGlass);

    // Right wall open cutaway with architectural column
    const rightPost = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.25, 0.16), oakBeamMat);
    rightPost.position.set(2.58, 1.34, -2.02);
    group.add(rightPost);

    // Pitched ceiling with exposed oak collar beams
    const rearSlope = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.12, 2.45), wallMat);
    rearSlope.position.set(0, 2.46, -0.96);
    rearSlope.rotation.x = -0.34;
    rearSlope.castShadow = true;
    group.add(rearSlope);

    [-1.6, 0, 1.6].forEach((xPos) => {
      const rafter = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 2.4), oakBeamMat);
      rafter.position.set(xPos, 2.36, -0.96);
      rafter.rotation.x = -0.34;
      group.add(rafter);
    });

    const sunPool = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.8), sunShaftMat);
    sunPool.rotation.x = -Math.PI / 2;
    sunPool.position.set(-1.35, 0.265, -0.4);
    group.add(sunPool);
  } else if (loftType === 'mansard') {
    // High-clearance near-vertical mansard walls (maximised floor area)
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.65, 4.2), wallMat);
    leftWall.position.set(-2.6, 1.54, 0);
    leftWall.castShadow = true;
    leftWall.receiveShadow = true;
    group.add(leftWall);

    // Rear mansard 72-degree wall + twin sash dormer openings
    const rearLeft = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.65, 0.18), wallMat);
    rearLeft.position.set(-2.02, 1.54, -2.02);
    rearLeft.rotation.x = 0.14;
    const rearMid = new THREE.Mesh(new THREE.BoxGeometry(0.76, 2.65, 0.18), wallMat);
    rearMid.position.set(0, 1.54, -2.02);
    rearMid.rotation.x = 0.14;
    const rearRight = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.65, 0.18), wallMat);
    rearRight.position.set(2.02, 1.54, -2.02);
    rearRight.rotation.x = 0.14;
    const rearSill = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.72, 0.2), wallMat);
    rearSill.position.set(0, 0.58, -2.05);
    const rearHeader = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.36, 0.2), wallMat);
    rearHeader.position.set(0, 2.68, -1.86);
    group.add(rearLeft, rearMid, rearRight, rearSill, rearHeader);

    // Twin tall mansard sash windows
    [-0.95, 0.95].forEach((wx) => {
      const f = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.55, 0.14), frameMat);
      f.position.set(wx, 1.72, -1.96);
      const g = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 1.42), glassMat);
      g.position.set(wx, 1.72, -1.95);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.05, 0.16), frameMat);
      bar.position.set(wx, 1.72, -1.95);
      group.add(f, g, bar);

      const pool = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.4), sunShaftMat);
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(wx, 0.265, -0.95);
      group.add(pool);
    });

    // High flat mansard ceiling + parapet trim
    const ceiling = new THREE.Mesh(new THREE.BoxGeometry(5.36, 0.14, 3.0), wallMat);
    ceiling.position.set(-0.04, 2.86, -0.5);
    ceiling.castShadow = true;
    group.add(ceiling);
  } else {
    // Rooflight: steeper pitched roof envelope with 3 recessed Velux skylights
    const leftGable = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.25, 4.2), wallMat);
    leftGable.position.set(-2.6, 1.34, 0);
    leftGable.castShadow = true;
    leftGable.receiveShadow = true;
    group.add(leftGable);

    const rearKnee = new THREE.Mesh(new THREE.BoxGeometry(5.36, 1.05, 0.18), wallMat);
    rearKnee.position.set(0, 0.74, -2.05);
    rearKnee.castShadow = true;
    rearKnee.receiveShadow = true;
    group.add(rearKnee);

    const pitchedSlope = new THREE.Mesh(new THREE.BoxGeometry(5.38, 0.12, 2.75), wallMat);
    pitchedSlope.position.set(-0.02, 2.02, -0.95);
    pitchedSlope.rotation.x = -0.62;
    pitchedSlope.castShadow = true;
    group.add(pitchedSlope);

    // Three flush skylight frames along the pitched roof
    [-1.55, 0, 1.55].forEach((sx) => {
      const skyGroup = new THREE.Group();
      skyGroup.position.set(sx, 2.08, -0.95);
      skyGroup.rotation.x = -0.62;

      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.18, 1.25), frameMat);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.2, 1.12), glassMat);
      skyGroup.add(frame, glass);
      group.add(skyGroup);

      const pool = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.15), sunShaftMat);
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(sx, 0.265, -0.55);
      group.add(pool);
    });
  }

  return group;
}

function buildRoomFurniture(roomType: RoomTypeId | null, isSoftwareGl: boolean): THREE.Group {
  const group = new THREE.Group();
  if (!roomType) return group;

  const oakMat = new THREE.MeshStandardMaterial({ color: 0xc59f6e, roughness: 0.58, metalness: 0.05 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x3f2e22, roughness: 0.52, metalness: 0.08 });
  const linenMat = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.9, metalness: 0.0 });
  const cobaltThrowMat = new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.85, metalness: 0.02 });
  const charcoalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.35 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xc99c42, roughness: 0.24, metalness: 0.88 });
  const ceramicMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.14, metalness: 0.05 });
  const rugMat = new THREE.MeshStandardMaterial({ color: 0xdbe2ec, roughness: 0.94, metalness: 0.0 });
  const foliageMat = new THREE.MeshStandardMaterial({ color: 0x3d6b47, roughness: 0.78, metalness: 0.02 });
  const potMat = new THREE.MeshStandardMaterial({ color: 0xb97a57, roughness: 0.82, metalness: 0.02 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    roughness: 0.08,
    metalness: 0.16,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
  });

  const floorY = 0.26; // Top of floor deck

  if (roomType === 'bedroom') {
    // Rug
    const rug = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.02, 2.1), rugMat);
    rug.position.set(0.1, floorY + 0.01, 0.25);
    rug.receiveShadow = true;
    group.add(rug);

    // Bed platform + 4 legs
    const bedGroup = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.18, 2.1), oakMat);
    frame.position.set(0, 0.2, 0);
    frame.castShadow = true;
    frame.receiveShadow = true;
    bedGroup.add(frame);

    [
      [-0.8, -0.95],
      [0.8, -0.95],
      [-0.8, 0.95],
      [0.8, 0.95],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.025, 0.14, 12), oakMat);
      leg.position.set(lx, 0.07, lz);
      bedGroup.add(leg);
    });

    // Upholstered headboard
    const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.92, 0.12), charcoalMat);
    headboard.position.set(0, 0.58, -1.0);
    headboard.castShadow = true;
    bedGroup.add(headboard);

    // Mattress
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.22, 1.98), linenMat);
    mattress.position.set(0, 0.4, 0.02);
    mattress.castShadow = true;
    bedGroup.add(mattress);

    // Cobalt runner throw across foot of bed
    const bedThrow = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.24, 0.72), cobaltThrowMat);
    bedThrow.position.set(0, 0.405, 0.56);
    bedThrow.castShadow = true;
    bedGroup.add(bedThrow);

    // Twin pillows
    [-0.4, 0.4].forEach((px) => {
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.13, 0.42), linenMat);
      pillow.position.set(px, 0.56, -0.68);
      pillow.rotation.x = 0.2;
      pillow.castShadow = true;
      bedGroup.add(pillow);
    });

    bedGroup.position.set(0.1, floorY, -0.35);
    group.add(bedGroup);

    // Twin nightstands + brass lamps
    [-1.12, 1.32].forEach((nx) => {
      const stand = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.42), oakMat);
      stand.position.set(nx, floorY + 0.23, -1.16);
      stand.castShadow = true;
      group.add(stand);

      const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.08, 16), brassMat);
      lampBase.position.set(nx, floorY + 0.5, -1.16);
      const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.22, 10), brassMat);
      lampStem.position.set(nx, floorY + 0.62, -1.16);
      const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 0.16, 18), linenMat);
      lampShade.position.set(nx, floorY + 0.76, -1.16);
      group.add(lampBase, lampStem, lampShade);
    });

    // Potted olive plant in corner
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.14, 0.34, 18), potMat);
    pot.position.set(-1.9, floorY + 0.17, 1.15);
    pot.castShadow = true;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.55, 10), darkWoodMat);
    trunk.position.set(-1.9, floorY + 0.58, 1.15);
    const canopy1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 1), foliageMat);
    canopy1.position.set(-1.9, floorY + 0.92, 1.15);
    canopy1.castShadow = true;
    const canopy2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2, 1), foliageMat);
    canopy2.position.set(-1.74, floorY + 0.82, 1.05);
    group.add(pot, trunk, canopy1, canopy2);
  } else if (roomType === 'ensuite') {
    // Freestanding soaking tub (composite capsule-like rim + basin)
    const tubGroup = new THREE.Group();
    const tubBody = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.54, 0.82), ceramicMat);
    tubBody.position.set(0, 0.28, 0);
    tubBody.castShadow = true;
    tubBody.receiveShadow = true;
    const tubWater = new THREE.Mesh(
      new THREE.BoxGeometry(1.52, 0.04, 0.64),
      new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.1, metalness: 0.1 })
    );
    tubWater.position.set(0, 0.54, 0);
    const tubRim = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.05, 0.86), ceramicMat);
    tubRim.position.set(0, 0.55, 0);

    // Floor-mounted brass bath filler
    const fillerStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.78, 12), brassMat);
    fillerStem.position.set(0.95, 0.39, -0.2);
    const fillerSpout = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.04), brassMat);
    fillerSpout.position.set(0.84, 0.76, -0.2);
    tubGroup.add(tubBody, tubRim, tubWater, fillerStem, fillerSpout);
    tubGroup.position.set(0.45, floorY, -0.55);
    group.add(tubGroup);

    // Walk-in frameless glass shower zone on the left
    const tray = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.06, 1.3), ceramicMat);
    tray.position.set(-1.65, floorY + 0.03, -0.95);
    const glassPanel = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.0, 1.25), glassMat);
    glassPanel.position.set(-1.02, floorY + 1.03, -0.95);
    const showerRail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.0, 0.05), charcoalMat);
    showerRail.position.set(-1.02, floorY + 1.03, -0.35);
    const showerPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.65, 10), brassMat);
    showerPipe.position.set(-1.65, floorY + 1.1, -1.55);
    const showerHead = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.03, 20), brassMat);
    showerHead.position.set(-1.65, floorY + 1.9, -1.32);
    group.add(tray, glassPanel, showerRail, showerPipe, showerHead);

    // Floating oak vanity + basin + circular mirror
    const vanity = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.45, 0.48), oakMat);
    vanity.position.set(1.35, floorY + 0.56, 1.15);
    vanity.castShadow = true;
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.14, 24), ceramicMat);
    basin.position.set(1.35, floorY + 0.85, 1.15);
    const bathMat = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.02, 0.65), rugMat);
    bathMat.position.set(0.45, floorY + 0.01, 0.35);
    group.add(vanity, basin, bathMat);
  } else if (roomType === 'office') {
    // Woven studio rug
    const rug = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.02, 1.9), rugMat);
    rug.position.set(0.15, floorY + 0.01, 0.15);
    rug.receiveShadow = true;
    group.add(rug);

    // Oak desk + drawer pedestal
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.07, 0.84), oakMat);
    deskTop.position.set(0.1, floorY + 0.75, -0.75);
    deskTop.castShadow = true;
    const pedLeft = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.72, 0.76), oakMat);
    pedLeft.position.set(-0.72, floorY + 0.36, -0.75);
    pedLeft.castShadow = true;
    const legRight = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 0.76), charcoalMat);
    legRight.position.set(1.1, floorY + 0.36, -0.75);
    group.add(deskTop, pedLeft, legRight);

    // Widescreen studio display + aluminum stand
    const monStand = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.14), charcoalMat);
    monStand.position.set(0.15, floorY + 0.87, -0.92);
    const monPanel = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.54, 0.04), charcoalMat);
    monPanel.position.set(0.15, floorY + 1.18, -0.9);
    const monScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.88, 0.48),
      new THREE.MeshStandardMaterial({ color: 0xdbeafe, emissive: 0x1d4ed8, emissiveIntensity: 0.25, roughness: 0.2 })
    );
    monScreen.position.set(0.15, floorY + 1.18, -0.878);
    group.add(monStand, monPanel, monScreen);

    // Brass architectural desk lamp
    const dLampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.03, 16), brassMat);
    dLampBase.position.set(-0.62, floorY + 0.8, -0.92);
    const dLampArm = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.42, 10), brassMat);
    dLampArm.position.set(-0.56, floorY + 1.0, -0.9);
    dLampArm.rotation.z = -0.3;
    const dLampHead = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.14, 16), brassMat);
    dLampHead.position.set(-0.46, floorY + 1.16, -0.88);
    dLampHead.rotation.z = 0.6;
    group.add(dLampBase, dLampArm, dLampHead);

    // Ergonomic task chair
    const chairGroup = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 5), charcoalMat);
    base.position.set(0, 0.05, 0);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.36, 12), charcoalMat);
    stem.position.set(0, 0.24, 0);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.08, 0.5), charcoalMat);
    seat.position.set(0, 0.44, 0);
    seat.castShadow = true;
    const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.56, 0.07), charcoalMat);
    backrest.position.set(0, 0.76, 0.22);
    backrest.rotation.x = 0.1;
    chairGroup.add(base, stem, seat, backrest);
    chairGroup.position.set(0.15, floorY, 0.12);
    group.add(chairGroup);

    // Modular oak shelving unit against left wall
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.4, 1.65), oakMat);
    shelf.position.set(-2.22, floorY + 0.7, 0.25);
    shelf.castShadow = true;
    group.add(shelf);

    // Olive plant
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.32, 16), potMat);
    pot.position.set(1.78, floorY + 0.16, -0.7);
    const tree = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 1), foliageMat);
    tree.position.set(1.78, floorY + 0.72, -0.7);
    const stem2 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.42, 10), darkWoodMat);
    stem2.position.set(1.78, floorY + 0.45, -0.7);
    group.add(pot, stem2, tree);
  } else {
    // Kids Playroom: circular play mat
    const mat = new THREE.Mesh(
      new THREE.CylinderGeometry(1.45, 1.45, 0.025, 36),
      new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.92 })
    );
    mat.position.set(0, floorY + 0.012, 0.1);
    mat.receiveShadow = true;
    group.add(mat);

    // Canvas Teepee tent (cone + 4 timber poles)
    const teepeeGroup = new THREE.Group();
    const tentBody = new THREE.Mesh(new THREE.ConeGeometry(0.82, 1.52, 6, 1, false), linenMat);
    tentBody.position.set(0, 0.76, 0);
    tentBody.castShadow = true;
    const tentTrim = new THREE.Mesh(new THREE.ConeGeometry(0.83, 0.36, 6, 1, true), cobaltThrowMat);
    tentTrim.position.set(0, 0.18, 0);
    teepeeGroup.add(tentBody, tentTrim);
    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI) / 2 + 0.4;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.85, 8), oakMat);
      pole.position.set(Math.cos(ang) * 0.32, 0.88, Math.sin(ang) * 0.32);
      pole.rotation.z = Math.cos(ang) * 0.4;
      pole.rotation.x = -Math.sin(ang) * 0.4;
      teepeeGroup.add(pole);
    }
    teepeeGroup.position.set(1.25, floorY, -0.75);
    group.add(teepeeGroup);

    // Low toy storage credenza
    const credenza = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.56, 0.46), oakMat);
    credenza.position.set(-0.65, floorY + 0.28, -1.35);
    credenza.castShadow = true;
    group.add(credenza);

    // Stacked architectural toy blocks
    const blockColors = [0x1d4ed8, 0xc99c42, 0x3d6b47];
    [
      [-0.75, 0.14, 0.35],
      [-0.4, 0.14, 0.38],
      [-0.58, 0.42, 0.36],
    ].forEach(([bx, by, bz], idx) => {
      const block = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.28, 0.28),
        new THREE.MeshStandardMaterial({ color: blockColors[idx], roughness: 0.65 })
      );
      block.position.set(bx, floorY + by, bz);
      block.rotation.y = idx * 0.35;
      block.castShadow = true;
      group.add(block);
    });

    // Soft bouclé reading beanbag
    const beanbag = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 16), cobaltThrowMat);
    beanbag.scale.set(1.15, 0.72, 1.15);
    beanbag.position.set(-1.55, floorY + 0.28, 0.65);
    beanbag.castShadow = true;
    group.add(beanbag);
  }

  return group;
}

export const LoftRoomCanvas: React.FC<LoftRoomCanvasProps> = ({
  loftType,
  roomType,
  floorFinish,
  wallFinish,
  daylight,
  cameraPreset,
  presetTrigger,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const stateRef = useRef({
    loftType,
    roomType,
    floorFinish,
    wallFinish,
    daylight,
  });
  stateRef.current = { loftType, roomType, floorFinish, wallFinish, daylight };

  const sceneRefs = useRef<{
    requestRender?: () => void;
    rebuildStructure?: () => void;
    rebuildFurniture?: () => void;
    updateLighting?: () => void;
    applyPreset?: (preset: CameraPreset) => void;
  }>({});

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let cancelled = false;
    let cleanupRenderer: (() => void) | null = null;

    const initThree = () => {
      if (cancelled || cleanupRenderer) return;

      const isSoftwareGl = (() => {
        try {
          const probe = document.createElement('canvas').getContext('webgl2');
          if (!probe) return true;
          const ext = probe.getExtension('WEBGL_debug_renderer_info');
          const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
          const gpu = String(probe.getParameter(param));
          probe.getExtension('WEBGL_lose_context')?.loseContext();
          return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
        } catch {
          return true;
        }
      })();

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
        });
      } catch {
        setWebglUnavailable(true);
        return;
      }

      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFShadowMap;

      const width = container.clientWidth || 640;
      const height = container.clientHeight || 460;
      renderer.setSize(width, height);
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.touchAction = 'none';
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x0f172a);
      scene.fog = new THREE.FogExp2(0x0f172a, 0.032);

      let envTarget: THREE.WebGLRenderTarget | null = null;
      if (!isSoftwareGl) {
        const pmrem = new THREE.PMREMGenerator(renderer);
        envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
        scene.environment = envTarget.texture;
        pmrem.dispose();
      }

      const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 80);
      camera.position.set(6.4, 4.4, 6.8);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 4.2;
    controls.maxDistance = 13.5;
    controls.minPolarAngle = 0.25;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.target.set(0, 1.15, -0.2);
    controls.update();

    // 3-point lighting rig
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.8);
    keyLight.position.set(5.5, 8.5, 4.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 512;
    keyLight.shadow.mapSize.height = 512;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 25;
    keyLight.shadow.camera.left = -5;
    keyLight.shadow.camera.right = 5;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.65);
    rimLight.position.set(-5.5, 4.0, -5.0);
    scene.add(rimLight);

    // Subtle grounded architectural grid + contact shadow plane
    const gridHelper = new THREE.GridHelper(14, 28, 0x1e3a8a, 0x1e293b);
    gridHelper.position.y = -0.02;
    scene.add(gridHelper);

    const shadowTex = createContactShadowTexture();
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(7.6, 6.4),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.75 })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.001;
    scene.add(contactShadow);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const floorTexCache = new Map<FloorFinishId, THREE.CanvasTexture>();
    const getFloorTexture = (id: FloorFinishId) => {
      const existing = floorTexCache.get(id);
      if (existing) return existing;
      const spec = FLOOR_FINISHES[id];
      const tex = createWoodFloorTexture(spec.hex, spec.grainHex, maxAniso);
      floorTexCache.set(id, tex);
      return tex;
    };

    const floorMat = new THREE.MeshStandardMaterial({
      map: getFloorTexture(stateRef.current.floorFinish),
      roughness: 0.62,
      metalness: 0.04,
    });

    let structureGroup: THREE.Group | null = null;
    let furnitureGroup: THREE.Group | null = null;

    // Coalesced on-demand renderer + camera preset transition
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let transitionActive = false;
    let lastTime = performance.now();
    let inViewport = true;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (disposed || !inViewport) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        const dt = Math.min(0.1, (now - lastTime) / 1000);
        lastTime = now;
        renderDirty = false;

        if (transitionActive) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, 7, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, 7, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, 7, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLookAt.x, 7, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLookAt.y, 7, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLookAt.z, 7, dt);

          const doneMoving =
            camera.position.distanceTo(_targetCamPos) < 0.03 &&
            controls.target.distanceTo(_targetLookAt) < 0.02;
          if (doneMoving) {
            camera.position.copy(_targetCamPos);
            controls.target.copy(_targetLookAt);
            transitionActive = false;
          }
        }

        const dampingChanged = controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || transitionActive || (dampingChanged && !isSoftwareGl)) {
            requestRender();
          }
        };

        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    function rebuildStructure() {
      if (structureGroup) {
        scene.remove(structureGroup);
        disposeGroup(structureGroup);
      }
      const nextTex = getFloorTexture(stateRef.current.floorFinish);
      if (floorMat.map !== nextTex) {
        floorMat.map = nextTex;
        floorMat.needsUpdate = true;
      }

      const wallHex = WALL_FINISHES[stateRef.current.wallFinish].hex;
      structureGroup = buildLoftStructure(stateRef.current.loftType, wallHex, floorMat, isSoftwareGl);
      scene.add(structureGroup);
      requestRender();
    }

    function rebuildFurniture() {
      if (furnitureGroup) {
        scene.remove(furnitureGroup);
        disposeGroup(furnitureGroup);
      }
      furnitureGroup = buildRoomFurniture(stateRef.current.roomType, isSoftwareGl);
      scene.add(furnitureGroup);
      requestRender();
    }

    function updateLighting() {
      const isGolden = stateRef.current.daylight === 'golden';
      keyLight.color.setHex(isGolden ? 0xffd7a3 : 0xfff8ed);
      keyLight.intensity = isGolden ? 2.1 : 1.75;
      keyLight.position.set(isGolden ? 6.8 : 5.5, isGolden ? 6.2 : 8.8, 4.5);
      hemiLight.color.setHex(isGolden ? 0xfde68a : 0xdbeafe);
      hemiLight.intensity = isGolden ? 0.72 : 0.88;
      requestRender();
    }

    function applyPreset(preset: CameraPreset) {
      if (preset === 'iso') {
        _targetCamPos.set(6.4, 4.4, 6.8);
        _targetLookAt.set(0, 1.15, -0.2);
      } else if (preset === 'interior') {
        _targetCamPos.set(2.2, 2.25, 4.4);
        _targetLookAt.set(-0.2, 1.0, -0.6);
      } else {
        _targetCamPos.set(0.01, 8.6, 1.4);
        _targetLookAt.set(0, 0.3, -0.2);
      }
      if (isSoftwareGl) {
        camera.position.copy(_targetCamPos);
        controls.target.copy(_targetLookAt);
        transitionActive = false;
      } else {
        transitionActive = true;
      }
      requestRender();
    }

    controls.addEventListener('start', () => {
      transitionActive = false;
    });
    controls.addEventListener('change', requestRender);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    const handleContextRestored = () => {
      setWebglUnavailable(false);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(100, entry.contentRect.width);
        const h = Math.max(100, entry.contentRect.height);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        requestRender();
      }
    });
    resizeObserver.observe(container);

    const visObserver = new IntersectionObserver(
      (entries) => {
        const visible = Boolean(entries[0]?.isIntersecting);
        inViewport = visible;
        if (visible) requestRender();
      },
      { rootMargin: '250px' }
    );
    visObserver.observe(container);

    rebuildStructure();
    rebuildFurniture();
    updateLighting();

    sceneRefs.current = {
      requestRender,
      rebuildStructure,
      rebuildFurniture,
      updateLighting,
      applyPreset,
    };

    requestRender();

    cleanupRenderer = () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      visObserver.disconnect();
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.dispose();
      if (structureGroup) disposeGroup(structureGroup);
      if (furnitureGroup) disposeGroup(furnitureGroup);
      floorMat.dispose();
      floorTexCache.forEach((tex) => tex.dispose());
      floorTexCache.clear();
      shadowTex.dispose();
      envTarget?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  };

    const bootObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          bootObserver.disconnect();
          initThree();
        }
      },
      { rootMargin: '550px' }
    );
    bootObserver.observe(container);

    return () => {
      cancelled = true;
      bootObserver.disconnect();
      cleanupRenderer?.();
    };
  }, []);

  useEffect(() => {
    sceneRefs.current.rebuildStructure?.();
  }, [loftType, floorFinish, wallFinish]);

  useEffect(() => {
    sceneRefs.current.rebuildFurniture?.();
  }, [roomType]);

  useEffect(() => {
    sceneRefs.current.updateLighting?.();
  }, [daylight]);

  useEffect(() => {
    if (presetTrigger > 0) {
      sceneRefs.current.applyPreset?.(cameraPreset);
    }
  }, [cameraPreset, presetTrigger]);

  if (webglUnavailable) {
    const spec = LOFT_TYPES[loftType];
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[#0F172A] p-8 text-center text-white">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#93C5FD]">
          {spec.blueprintCode}
        </p>
        <p className="mt-2 font-display text-2xl font-semibold">
          {spec.title} · {spec.areaSqm} m²
        </p>
        <p className="mt-2 max-w-sm text-sm text-[#94A3B8]">
          {roomType ? ROOM_TYPES[roomType].name : 'Select a room layout'} configured with{' '}
          {FLOOR_FINISHES[floorFinish].label.toLowerCase()} flooring.
        </p>
      </div>
    );
  }

  return <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />;
};
